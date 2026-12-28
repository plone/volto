import React from 'react';
import { render } from '@testing-library/react';
import configureStore from 'redux-mock-store';
import { Provider } from 'react-intl-redux';
import { CookiesProvider } from 'react-cookie';
import jwt from 'jsonwebtoken';
import config from '@plone/volto/registry';

import { __test__ as Edit } from './Edit';

const mockStore = configureStore();

vi.mock('@plone/volto/components/manage/Form');
vi.mock('../Toolbar/Toolbar', () => ({
  default: vi.fn(() => <div id="Portal" />),
}));
vi.mock('../Sidebar/Sidebar', () => ({
  default: vi.fn(() => <div id="Sidebar" />),
}));

describe('Edit', () => {
  it('renders an empty edit component', () => {
    const store = mockStore({
      userSession: {
        token: jwt.sign({ fullname: 'John Doe' }, 'secret'),
      },
      actions: {
        actions: {
          document_actions: [],
          object: [
            {
              icon: '',
              id: 'edit',
              title: 'Edit',
            },
          ],
        },
      },
      schema: {
        schema: null,
      },
      content: {
        data: null,
        get: {
          loading: false,
          loaded: true,
        },
        update: {
          loading: false,
          loaded: true,
        },
      },
      intl: {
        locale: 'en',
        messages: {},
      },
    });
    const { container } = render(
      <Provider store={store}>
        <CookiesProvider>
          <div id="toolbar"></div>
          <Edit location={{ pathname: '/blog', search: {} }} />
          <div id="sidebar"></div>
        </CookiesProvider>
      </Provider>,
    );

    expect(container).toMatchSnapshot();
  });

  it('renders an edit component', () => {
    const store = mockStore({
      userSession: {
        token: jwt.sign({ fullname: 'John Doe' }, 'secret'),
      },
      actions: {
        actions: {
          document_actions: [],
          object: [
            {
              icon: '',
              id: 'edit',
              title: 'Edit',
            },
          ],
        },
      },
      schema: {
        schema: {
          some: 'field',
        },
      },
      content: {
        data: {},
        get: {
          loading: false,
          loaded: true,
        },
        update: {
          loading: false,
          loaded: true,
        },
      },
      intl: {
        locale: 'en',
        messages: {},
      },
    });
    const { container } = render(
      <Provider store={store}>
        <CookiesProvider>
          <div id="toolbar"></div>
          <Edit location={{ pathname: '/blog', search: {} }} />
          <div id="sidebar"></div>
        </CookiesProvider>
      </Provider>,
    );

    expect(container).toMatchSnapshot();
  });

  describe('forms per content type', () => {
    const schema = { title: 'Page', fieldsets: [], properties: {} };
    const content = { '@id': '/page', '@type': 'Document', title: 'A page' };
    let components;

    beforeEach(() => {
      components = config.components;
      config.set('components', {});
    });

    afterEach(() => {
      config.set('components', components);
    });

    const makeStore = ({ data = content, editSchema = schema } = {}) =>
      mockStore({
        userSession: { token: jwt.sign({ fullname: 'John Doe' }, 'secret') },
        actions: {
          actions: { object: [{ icon: '', id: 'edit', title: 'Edit' }] },
        },
        schema: { schema: editSchema },
        content: {
          data,
          get: { loading: false, loaded: true },
          update: { loading: false, loaded: false },
        },
        intl: { locale: 'en', messages: {} },
      });

    const renderEdit = (store) =>
      render(
        <Provider store={store}>
          <CookiesProvider>
            <div id="toolbar"></div>
            <Edit location={{ pathname: '/page/edit', search: {} }} />
            <div id="sidebar"></div>
          </CookiesProvider>
        </Provider>,
      );

    const registerForm = (type) => {
      const component = vi.fn(() => <div className="RegisteredEditForm" />);
      config.registerComponent({
        name: 'EditForm',
        dependencies: [type],
        component,
      });
      return component;
    };

    it('renders the default edit form', () => {
      const { container } = renderEdit(makeStore());
      expect(container.querySelector('#page-edit #Form')).not.toBeNull();
    });

    it('renders the edit form registered for the type', () => {
      const EditForm = registerForm('Document');
      const { container } = renderEdit(makeStore());
      expect(container.querySelector('.RegisteredEditForm')).not.toBeNull();
      expect(container.querySelector('#Form')).toBeNull();
      const props = EditForm.mock.calls.at(-1)[0];
      expect(props).toMatchObject({
        content,
        schema,
        pathname: '/page/edit',
        visual: true,
        isFormSelected: true,
        loading: false,
        requestError: null,
      });
      expect(props.formRef).toHaveProperty('current');
    });

    it('ignores an edit form registered for another type', () => {
      const EditForm = registerForm('Event');
      const { container } = renderEdit(makeStore());
      expect(container.querySelector('#Form')).not.toBeNull();
      expect(EditForm).not.toHaveBeenCalled();
    });

    it('renders the default form until the schema is loaded', () => {
      const EditForm = registerForm('Document');
      const { container } = renderEdit(makeStore({ editSchema: null }));
      expect(container.querySelector('#Form')).not.toBeNull();
      expect(EditForm).not.toHaveBeenCalled();
    });

    it('saves what the registered form submits', () => {
      const EditForm = registerForm('Document');
      const store = makeStore();
      renderEdit(store);
      EditForm.mock.calls.at(-1)[0].onSubmit({ title: 'Changed' });
      expect(store.getActions().at(-1)).toMatchObject({
        type: 'UPDATE_CONTENT',
        request: {
          op: 'patch',
          path: '/page',
          data: { title: 'Changed' },
        },
      });
    });
  });
});
