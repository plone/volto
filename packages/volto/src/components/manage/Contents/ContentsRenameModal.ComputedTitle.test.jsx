import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { applyMiddleware, combineReducers, createStore } from 'redux';
import { Provider } from 'react-intl-redux';

import config from '@plone/volto/registry';
import TextWidget from '@plone/volto/components/manage/Widgets/TextWidget';
import ContentsRenameModal from './ContentsRenameModal';

const HINT = 'This title is generated automatically.';

const titleField = { title: 'Title', type: 'string' };

const schemas = {
  Document: { properties: { title: titleField } },
  Folder: { properties: { title: titleField } },
  // The title is not in the schema, or is a read-only field
  Person: { properties: { first_name: { title: 'First name' } } },
  DisplayPerson: { properties: { title: { ...titleField, mode: 'display' } } },
  HiddenPerson: { properties: { title: { ...titleField, mode: 'hidden' } } },
};

const item = (id, type) => ({
  id,
  title: `Title of ${id}`,
  url: `/folder/${id}`,
  type,
});

const setup = (items, getSchema = (type) => Promise.resolve(schemas[type])) => {
  const requests = [];
  // Stands in for the API middleware: dispatching a request returns a promise
  const api = () => (next) => (action) => {
    if (!action.request) return next(action);
    requests.push(action);
    return action.type === 'GET_SCHEMA'
      ? getSchema(action.request.path.split('/@types/')[1])
      : Promise.resolve();
  };
  const store = createStore(
    combineReducers({
      content: (state = { update: { loading: false, loaded: false } }) => state,
      intl: (state = { locale: 'en', messages: {} }) => state,
    }),
    applyMiddleware(api),
  );
  const ui = (props) => (
    <Provider store={store}>
      <ContentsRenameModal
        open
        onOk={() => {}}
        onCancel={() => {}}
        items={items}
        {...props}
      />
    </Provider>
  );
  const { rerender } = render(ui());

  return {
    rerender: (props) => rerender(ui(props)),
    schemaPaths: () =>
      requests
        .filter(({ type }) => type === 'GET_SCHEMA')
        .map(({ request }) => request.path),
    patches: () =>
      requests
        .filter(({ type }) => type === 'UPDATE_CONTENT')
        .flatMap(({ request }) => request),
  };
};

const field = (name) => document.querySelector(`input[name="${name}"]`);
const loader = () => document.querySelector('.ui.loader').closest('.dimmer');
const opened = () => waitFor(() => expect(field('0_title')).not.toBeNull());
const loaded = async () => {
  await opened();
  await waitFor(() => expect(loader()).not.toHaveClass('active'));
};

describe('ContentsRenameModal with computed titles', () => {
  beforeEach(() => {
    config.widgets = { ...config.widgets, default: TextWidget };
  });

  it('enables the title and short name of a Document', async () => {
    setup([item('page', 'Document')]);
    await loaded();

    expect(field('0_title')).toBeEnabled();
    expect(field('0_title')).toHaveValue('Title of page');
    expect(field('0_id')).toBeEnabled();
    expect(screen.queryByText(HINT)).toBeNull();
  });

  it.each(['Person', 'DisplayPerson', 'HiddenPerson'])(
    'disables the title of a %s, whose title is not editable',
    async (type) => {
      setup([item('ada', type)]);
      await loaded();

      expect(field('0_title')).toBeDisabled();
      expect(field('0_title')).toHaveValue('Title of ada');
      expect(screen.getByText(HINT)).toBeInTheDocument();
      expect(field('0_id')).toBeEnabled();
    },
  );

  it('handles a mixed selection and does not send the computed titles', async () => {
    const { patches } = setup([
      item('page', 'Document'),
      item('ada', 'Person'),
      item('folder', 'Folder'),
    ]);
    await loaded();

    expect(field('0_title')).toBeEnabled();
    expect(field('1_title')).toBeDisabled();
    expect(field('2_title')).toBeEnabled();
    expect(screen.getAllByText(HINT)).toHaveLength(1);

    fireEvent.change(field('0_title'), { target: { value: 'New title' } });
    fireEvent.change(field('1_id'), { target: { value: 'lovelace' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));

    expect(patches().map(({ path, data }) => [path, data])).toEqual([
      ['/folder/page', { id: 'page', title: 'New title' }],
      ['/folder/ada', { id: 'lovelace' }],
      ['/folder/folder', { id: 'folder', title: 'Title of folder' }],
    ]);
  });

  it('fetches each schema once per type, and only when open', async () => {
    const { rerender, schemaPaths } = setup([
      item('ada', 'Person'),
      item('grace', 'Person'),
      item('page', 'Document'),
      item('page-2', 'Document'),
    ]);
    await loaded();
    // Contents passes a new array of items on every render
    rerender({
      items: [
        item('ada', 'Person'),
        item('grace', 'Person'),
        item('page', 'Document'),
        item('page-2', 'Document'),
      ],
    });
    await loaded();

    expect(schemaPaths()).toEqual([
      '/folder/ada/@types/Person',
      '/folder/page/@types/Document',
    ]);
  });

  it('does not fetch schemas while closed', () => {
    const { rerender, schemaPaths } = setup([]);
    rerender({ open: false, items: [item('ada', 'Person')] });

    expect(schemaPaths()).toEqual([]);
  });

  it('keeps the titles disabled while the schemas are loading', async () => {
    let resolve;
    setup(
      [item('page', 'Document')],
      () => new Promise((_resolve) => (resolve = _resolve)),
    );
    await opened();

    expect(loader()).toHaveClass('active');
    expect(loader()).toHaveTextContent('Loading');
    expect(field('0_title')).toBeDisabled();
    expect(screen.queryByText(HINT)).toBeNull();

    resolve(schemas.Document);
    await loaded();
    expect(field('0_title')).toBeEnabled();
  });

  it('keeps a title editable if its schema cannot be loaded', async () => {
    setup([item('page', 'Document'), item('ada', 'Person')], (type) =>
      type === 'Document'
        ? Promise.reject(new Error('500'))
        : Promise.resolve(schemas[type]),
    );
    await loaded();

    expect(field('0_title')).toBeEnabled();
    expect(field('1_title')).toBeDisabled();
  });
});
