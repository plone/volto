import React from 'react';
import { render } from '@testing-library/react';
import configureStore from 'redux-mock-store';
import { Provider } from 'react-intl-redux';
import EditForm from './EditForm';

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
  properties: { title: { type: 'string' } },
};

const content = {
  '@id': '/page',
  '@type': 'Document',
  '@components': { navroot: { navroot: { '@id': '/' } } },
  title: 'A page',
};

describe('EditForm', () => {
  const store = mockStore({ intl: { locale: 'en', messages: {} } });
  const renderForm = (props = {}) => {
    const formRef = React.createRef();
    const result = render(
      <Provider store={store}>
        <EditForm
          content={content}
          schema={schema}
          formRef={formRef}
          onSubmit={() => {}}
          pathname="/page/edit"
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

  it('gives the form ref to Form, for the Save button of the view', () => {
    const { formRef } = renderForm();
    expect(formRef.current.onSubmit()).toBe('submitted');
  });

  it('edits the item with the props of the view', () => {
    const onSubmit = vi.fn();
    const onSelectForm = vi.fn();
    renderForm({
      onSubmit,
      onSelectForm,
      isFormSelected: false,
      requestError: 'Oops',
      loading: true,
    });
    expect(formProps.mock.calls.at(-1)[0]).toMatchObject({
      isEditForm: true,
      type: 'Document',
      formData: content,
      navRoot: { '@id': '/' },
      schema,
      onSubmit,
      onSelectForm,
      isFormSelected: false,
      requestError: 'Oops',
      loading: true,
      pathname: '/page/edit',
      visual: true,
      title: 'Edit Page',
    });
  });

  it('renders before the item and its schema are loaded', () => {
    const { container } = renderForm({ content: null, schema: null });
    expect(container.querySelector('.Form')).not.toBeNull();
    expect(formProps.mock.calls.at(-1)[0]).toMatchObject({
      type: undefined,
      title: null,
      navRoot: {},
    });
  });
});
