import React from 'react';
import renderer from 'react-test-renderer';
import configureStore from 'redux-mock-store';
import { Provider } from 'react-intl-redux';
import { MemoryRouter } from 'react-router-dom';
import Form, { Form as FormComponent } from './Form';
import config from '@plone/volto/registry';

const mockStore = configureStore();
const errorMessage =
  "[{'message': 'The specified email is not valid.', 'field': 'contact_email', 'error': 'ValidationError'}";

vi.mock('@plone/volto/components/manage/Form');
vi.mock('@plone/volto/helpers/Utils/withSaveAsDraft', async () => {
  const React = await import('react');
  const { default: config } = await import('@plone/volto/registry');

  return {
    default: () => (WrappedComponent) =>
      React.forwardRef((props, ref) =>
        config.experimental?.saveAsDraft?.enabled ? (
          <div data-autosave-wrapper="true">
            <WrappedComponent
              {...props}
              checkSavedDraft={vi.fn()}
              onSaveDraft={vi.fn()}
              onCancelDraft={vi.fn()}
              ref={ref}
            />
          </div>
        ) : (
          <WrappedComponent {...props} ref={ref} />
        ),
      ),
  };
});

describe('Form', () => {
  beforeEach(() => {
    config.experimental = {
      ...(config.experimental || {}),
      saveAsDraft: {
        enabled: false,
      },
    };
  });

  it('validates blocks with a blockSchema on submit when there is no content', () => {
    // The content type layout editor renders the form without content
    const { initialBlocksFocus } = config.blocks;
    config.blocks.initialBlocksFocus = {};
    config.blocks.blocksConfig.blockWithSchema = {
      id: 'blockWithSchema',
      blockSchema: () => ({
        fieldsets: [{ id: 'default', title: 'Default', fields: ['url'] }],
        properties: { url: { title: 'URL' } },
        required: [],
      }),
    };
    const store = mockStore({
      intl: {
        locale: 'en',
        messages: {},
      },
      content: {
        data: null,
        create: {
          loading: false,
          loaded: true,
        },
      },
    });
    const formData = {
      blocks: { a: { '@type': 'blockWithSchema', url: '/image' } },
      blocks_layout: { items: ['a'] },
    };
    const onSubmit = vi.fn();
    const ref = React.createRef();

    renderer.create(
      <Provider store={store}>
        <MemoryRouter initialEntries={['/controlpanel/dexterity-types/book']}>
          <Form
            ref={ref}
            formData={formData}
            schema={{
              fieldsets: [
                {
                  id: 'default',
                  title: 'Default',
                  fields: ['blocks', 'blocks_layout'],
                },
              ],
              properties: {
                blocks: {},
                blocks_layout: {},
              },
              required: [],
            }}
            onSubmit={onSubmit}
            onCancel={() => {}}
          />
        </MemoryRouter>
      </Provider>,
    );

    try {
      expect(() => ref.current.onSubmit()).not.toThrow();
      expect(onSubmit).toHaveBeenCalledWith(formData);
    } finally {
      delete config.blocks.blocksConfig.blockWithSchema;
      config.blocks.initialBlocksFocus = initialBlocksFocus;
    }
  });

  it('renders a form component', () => {
    const store = mockStore({
      intl: {
        locale: 'en',
        messages: {},
      },
      content: {
        data: {},
        create: {
          loading: false,
          loaded: true,
        },
      },
    });
    const route = '/some-route';
    const component = renderer.create(
      <Provider store={store}>
        <MemoryRouter initialEntries={[route]}>
          <Form
            schema={{
              fieldsets: [
                {
                  id: 'default',
                  title: 'Default',
                  fields: ['title'],
                },
              ],
              properties: {
                title: {},
              },
              required: [],
            }}
            requestError={errorMessage}
            onSubmit={() => {}}
            onCancel={() => {}}
          />
        </MemoryRouter>
      </Provider>,
    );
    const json = component.toJSON();
    expect(json).toMatchSnapshot();
  });

  it('does not wrap the form with autosave when the experimental flag is disabled', () => {
    const store = mockStore({
      intl: {
        locale: 'en',
        messages: {},
      },
      content: {
        data: {},
        create: {
          loading: false,
          loaded: true,
        },
      },
    });

    const component = renderer.create(
      <Provider store={store}>
        <MemoryRouter initialEntries={['/some-route']}>
          <Form
            schema={{
              fieldsets: [
                {
                  id: 'default',
                  title: 'Default',
                  fields: ['title'],
                },
              ],
              properties: {
                title: {},
              },
              required: [],
            }}
            requestError={errorMessage}
            onSubmit={() => {}}
            onCancel={() => {}}
          />
        </MemoryRouter>
      </Provider>,
    );

    expect(
      component.root.findAllByProps({ 'data-autosave-wrapper': 'true' }),
    ).toHaveLength(0);
  });

  it('wraps the form with autosave when the experimental flag is enabled', () => {
    config.experimental = {
      ...config.experimental,
      saveAsDraft: {
        enabled: true,
      },
    };

    const store = mockStore({
      intl: {
        locale: 'en',
        messages: {},
      },
      content: {
        data: {},
        create: {
          loading: false,
          loaded: true,
        },
      },
    });

    const component = renderer.create(
      <Provider store={store}>
        <MemoryRouter initialEntries={['/some-route']}>
          <Form
            schema={{
              fieldsets: [
                {
                  id: 'default',
                  title: 'Default',
                  fields: ['title'],
                },
              ],
              properties: {
                title: {},
              },
              required: [],
            }}
            requestError={errorMessage}
            onSubmit={() => {}}
            onCancel={() => {}}
          />
        </MemoryRouter>
      </Provider>,
    );

    expect(
      component.root.findAllByProps({ 'data-autosave-wrapper': 'true' }),
    ).toHaveLength(1);
  });
});
const layout = ['a', 'b', 'c', 'd'];

const selectBlock = ({
  id,
  selected = null,
  multiSelected = [],
  ctrlKey = false,
  metaKey = true,
  shiftKey = false,
  withoutEvent = false,
}) => {
  const setUIState = vi.fn();
  const form = Object.create(FormComponent.prototype);
  form.state = {
    formData: {
      blocks: Object.fromEntries(
        layout.map((blockId) => [blockId, { '@type': 'slate' }]),
      ),
      blocks_layout: { items: layout },
    },
  };
  form.props = {
    uiState: { selected, multiSelected },
    setUIState,
    onSelectForm: null,
  };

  form.onSelectBlock(
    id,
    true,
    withoutEvent ? undefined : { ctrlKey, metaKey, shiftKey },
  );

  return setUIState.mock.calls[0][0];
};

describe('Form top-level block selection', () => {
  it.each([
    ['Meta', { metaKey: true }],
    ['Control', { ctrlKey: true, metaKey: false }],
  ])('promotes the active block with %s-click', (_modifier, eventModifiers) => {
    expect(selectBlock({ id: 'a', selected: 'a', ...eventModifiers })).toEqual({
      selected: null,
      multiSelected: ['a'],
      gridSelected: null,
    });
  });

  it('includes the active block when adding another block', () => {
    expect(selectBlock({ id: 'b', selected: 'a' }).multiSelected).toEqual([
      'a',
      'b',
    ]);
  });

  it('adds blocks without inserting null ghost selections', () => {
    expect(
      selectBlock({ id: 'c', multiSelected: ['a', 'b'] }).multiSelected,
    ).toEqual(['a', 'b', 'c']);
  });

  it('removes only the clicked multi-selection member', () => {
    expect(
      selectBlock({ id: 'b', multiSelected: ['a', 'b', 'c'] }).multiSelected,
    ).toEqual(['a', 'c']);
  });

  it('returns an empty selection after removing the final member', () => {
    expect(
      selectBlock({ id: 'a', multiSelected: ['a'] }).multiSelected,
    ).toEqual([]);
  });

  it('selects a contiguous Shift-click range from the active block', () => {
    const getSelection = vi
      .spyOn(window, 'getSelection')
      .mockReturnValue({ empty: vi.fn() });

    expect(
      selectBlock({
        id: 'd',
        selected: 'b',
        metaKey: false,
        shiftKey: true,
      }).multiSelected,
    ).toEqual(['b', 'c', 'd']);

    getSelection.mockRestore();
  });

  it('selects a backward Shift-click range from the active block', () => {
    const getSelection = vi
      .spyOn(window, 'getSelection')
      .mockReturnValue({ empty: vi.fn() });

    expect(
      selectBlock({
        id: 'a',
        selected: 'c',
        metaKey: false,
        shiftKey: true,
      }).multiSelected,
    ).toEqual(['a', 'b', 'c']);

    getSelection.mockRestore();
  });

  it('extends the range on Shift+arrow keyboard navigation without an event', () => {
    const getSelection = vi
      .spyOn(window, 'getSelection')
      .mockReturnValue({ empty: vi.fn() });

    expect(
      selectBlock({ id: 'c', selected: 'b', withoutEvent: true }).multiSelected,
    ).toEqual(['b', 'c']);

    getSelection.mockRestore();
  });
});

describe('Form autosave draft', () => {
  const store = mockStore({
    intl: { locale: 'en', messages: {} },
    content: { data: {}, create: { loading: false, loaded: true } },
  });
  const schema = {
    fieldsets: [{ id: 'default', title: 'Default', fields: ['title'] }],
    properties: { title: {} },
    required: [],
  };
  const renderForm = (props) => (
    <Provider store={store}>
      <MemoryRouter initialEntries={['/page/edit']}>
        <Form
          schema={schema}
          formData={{ title: 'Page' }}
          onSubmit={() => {}}
          onCancel={() => {}}
          {...props}
        />
      </MemoryRouter>
    </Provider>
  );

  beforeEach(() => {
    config.experimental = {
      ...(config.experimental || {}),
      saveAsDraft: { enabled: false },
    };
  });

  it('clears the draft on submit without a saveRequest', () => {
    const onCancelDraft = vi.fn();
    const ref = React.createRef();
    renderer.create(renderForm({ ref, onCancelDraft }));
    ref.current.onSubmit();
    expect(onCancelDraft).toHaveBeenCalledTimes(1);
  });

  it('keeps the draft with a saveRequest until the save succeeds', () => {
    const onCancelDraft = vi.fn();
    const ref = React.createRef();
    const component = renderer.create(
      renderForm({
        ref,
        onCancelDraft,
        saveRequest: { loading: false, loaded: false },
      }),
    );
    const rerender = (saveRequest) =>
      renderer.act(() => {
        component.update(renderForm({ ref, onCancelDraft, saveRequest }));
      });

    ref.current.onSubmit();
    rerender({ loading: true, loaded: false });
    rerender({ loading: false, loaded: false, error: { status: 503 } });
    expect(onCancelDraft).not.toHaveBeenCalled();

    ref.current.onSubmit();
    rerender({ loading: true, loaded: false });
    rerender({ loading: false, loaded: true, error: null });
    expect(onCancelDraft).toHaveBeenCalledTimes(1);
  });
});
