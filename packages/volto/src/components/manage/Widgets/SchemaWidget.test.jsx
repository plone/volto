import React from 'react';
import { act, fireEvent, render } from '@testing-library/react';
import configureStore from 'redux-mock-store';
import { Provider } from 'react-intl-redux';

import SchemaWidget from './SchemaWidget';

vi.mock('@plone/volto/helpers/Loadable/Loadable');
beforeAll(async () => {
  const { __setLoadables } =
    await import('@plone/volto/helpers/Loadable/Loadable');
  await __setLoadables();
});

const mockStore = configureStore();

test('renders a schema widget component', () => {
  const store = mockStore({
    intl: {
      locale: 'en',
      messages: {},
    },
  });

  const { container } = render(
    <Provider store={store}>
      <SchemaWidget
        id="my-field"
        title="My field"
        onChange={() => {}}
        value={'{"fieldsets": [{"fields": []}]}'}
      />
    </Provider>,
  );

  expect(container).toMatchSnapshot();
});

test('reorders fields and fieldsets', async () => {
  const store = mockStore({ intl: { locale: 'en', messages: {} } });
  const onChange = vi.fn();
  const field = { behavior: 'plone.dexterity.schema.generated.Page' };
  const value = {
    fieldsets: [
      { id: 'default', title: 'Default', fields: ['title', 'color', 'size'] },
      { id: 'other', title: 'Other', fields: [] },
    ],
    properties: {
      title: { title: 'Title', type: 'string', behavior: 'plone.basic' },
      color: { ...field, title: 'Color', type: 'string' },
      size: { ...field, title: 'Size', type: 'string' },
    },
    required: [],
  };
  const { container } = render(
    <Provider store={store}>
      <SchemaWidget
        id="my-field"
        title="My field"
        onChange={onChange}
        value={JSON.stringify(value)}
      />
    </Provider>,
  );
  const pressEnter = async () => {
    fireEvent.keyDown(document.activeElement, { key: 'Enter' });
    fireEvent.keyUp(document.activeElement, { key: 'Enter' });
    await act(() => new Promise((resolve) => setTimeout(resolve, 50)));
  };
  // The first `Enter` starts to drag and goes to the only other item
  const moveToOther = async (handle) => {
    act(() => handle.focus());
    await pressEnter();
    await pressEnter();
    return onChange.mock.lastCall[1];
  };

  const { fieldsets } = await moveToOther(
    container.querySelector('[data-drag-item="color"]'),
  );
  expect(fieldsets[0].fields).toEqual(['title', 'size', 'color']);

  const result = await moveToOther(
    container.querySelector('[data-drag-item="default"] .drag.handle'),
  );
  expect(result.fieldsets.map(({ id }) => id)).toEqual(['other', 'default']);
});
