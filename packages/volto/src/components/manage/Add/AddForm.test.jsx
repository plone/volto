import React from 'react';
import { render } from '@testing-library/react';
import configureStore from 'redux-mock-store';
import { Provider } from 'react-intl-redux';
import config from '@plone/volto/registry';
import AddForm, { getInitialBlocks, getInitialFormData } from './AddForm';

const mockStore = configureStore();

const { formProps } = vi.hoisted(() => ({ formProps: vi.fn() }));

vi.mock('@plone/volto/components/manage/Form', async () => {
  const { forwardRef, useImperativeHandle } = await import('react');
  return {
    Form: forwardRef((props, ref) => {
      formProps(props);
      useImperativeHandle(ref, () => ({ onSubmit: () => 'submitted' }));
      return <div className="Form" />;
    }),
  };
});

const schema = {
  title: 'Page',
  fieldsets: [],
  required: [],
  properties: {
    title: { type: 'string' },
    blocks: { default: {} },
    blocks_layout: { default: { items: [] } },
  },
};

const withBlockDefaults = {
  ...schema,
  properties: {
    ...schema.properties,
    blocks: {
      default: {
        a: { '@type': 'title' },
        b: { '@type': 'slate' },
      },
    },
    blocks_layout: { default: { items: ['a', 'b'] } },
  },
};

const lastFormProps = () => formProps.mock.calls.at(-1)[0];

describe('getInitialBlocks', () => {
  let initialBlocks;

  beforeEach(() => {
    initialBlocks = config.blocks.initialBlocks;
    config.blocks.initialBlocks = {};
  });

  afterEach(() => {
    config.blocks.initialBlocks = initialBlocks;
  });

  it('returns no blocks for a type without initial blocks', () => {
    expect(getInitialBlocks('Document', schema)).toEqual([
      undefined,
      undefined,
    ]);
  });

  it('builds the blocks of the type from block types', () => {
    config.blocks.initialBlocks.Document = ['title', 'slate'];
    const [blocks, layout] = getInitialBlocks('Document', schema);
    expect(layout).toHaveLength(2);
    expect(layout.map((id) => blocks[id]['@type'])).toEqual(['title', 'slate']);
  });

  it('builds the blocks of the type from block data', () => {
    config.blocks.initialBlocks.Document = [
      { '@type': 'title' },
      { '@type': 'slate', value: 'Text' },
    ];
    const [blocks, layout] = getInitialBlocks('Document', schema);
    expect(blocks[layout[1]]).toEqual({ '@type': 'slate', value: 'Text' });
  });

  it('prefers the defaults of the schema, and keeps their layout ids', () => {
    config.blocks.initialBlocks.Document = ['slate'];
    const [blocks, layout] = getInitialBlocks('Document', withBlockDefaults);
    expect(layout).toHaveLength(2);
    expect(layout.map((id) => blocks[id]['@layout'])).toEqual(['a', 'b']);
    expect(layout.map((id) => blocks[id].block)).toEqual(layout);
  });
});

describe('getInitialFormData', () => {
  it('uses the given blocks and the container as parent', () => {
    expect(
      getInitialFormData({
        schema,
        content: { '@id': '/folder' },
        initialBlocks: { x: { '@type': 'slate' } },
        initialBlocksLayout: ['x'],
      }),
    ).toEqual({
      blocks: { x: { '@type': 'slate' } },
      blocks_layout: { items: ['x'] },
      parent: { '@id': '/folder' },
    });
  });

  it('falls back to the defaults of the blocks fields', () => {
    expect(getInitialFormData({ schema })).toEqual({
      blocks: {},
      blocks_layout: { items: [] },
      parent: { '@id': '' },
    });
  });

  it('has no blocks fields for a schema without them', () => {
    expect(
      getInitialFormData({
        schema: { ...schema, properties: { title: { type: 'string' } } },
        content: { '@id': '/folder' },
      }),
    ).toEqual({ parent: { '@id': '/folder' } });
  });
});

describe('AddForm', () => {
  const store = mockStore({ intl: { locale: 'en', messages: {} } });
  const renderForm = (props = {}) => {
    const formRef = React.createRef();
    const result = render(
      <Provider store={store}>
        <AddForm
          type="Document"
          schema={schema}
          content={{ '@id': '/folder' }}
          formRef={formRef}
          onSubmit={() => {}}
          pathname="/folder/add"
          visual
          {...props}
        />
      </Provider>,
    );
    return { ...result, formRef };
  };

  beforeEach(() => {
    formProps.mockClear();
  });

  it('renders the form in #page-add', () => {
    const { container } = renderForm();
    expect(container.querySelector('#page-add .Form')).not.toBeNull();
  });

  it('gives the form ref to Form, for the Save button of the view', () => {
    const { formRef } = renderForm();
    expect(formRef.current.onSubmit()).toBe('submitted');
  });

  it('passes the props of the view to Form', () => {
    const onSubmit = vi.fn();
    renderForm({ onSubmit, requestError: 'Oops', loading: true });
    expect(lastFormProps()).toMatchObject({
      type: 'Document',
      schema,
      onSubmit,
      requestError: 'Oops',
      loading: true,
      pathname: '/folder/add',
      visual: true,
      isFormSelected: true,
      title: 'Add Page',
    });
  });

  it('starts with the initial form data', () => {
    renderForm();
    expect(lastFormProps().formData).toEqual({
      blocks: {},
      blocks_layout: { items: [] },
      parent: { '@id': '/folder' },
    });
  });

  it('starts with the given initialFormData instead', () => {
    renderForm({ initialFormData: { title: 'Copy' } });
    expect(lastFormProps().formData).toEqual({ title: 'Copy' });
  });
});
