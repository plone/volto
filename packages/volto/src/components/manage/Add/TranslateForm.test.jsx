import React from 'react';
import { render, fireEvent } from '@testing-library/react';
import configureStore from 'redux-mock-store';
import { Provider } from 'react-intl-redux';
import TranslateForm, { getTranslationFormData } from './TranslateForm';

const mockStore = configureStore();

const { formProps, sourceProps } = vi.hoisted(() => ({
  formProps: vi.fn(),
  sourceProps: vi.fn(),
}));

vi.mock('@plone/volto/components/manage/Form', async () => {
  const { forwardRef, useImperativeHandle } = await import('react');
  return {
    Form: forwardRef((props, ref) => {
      formProps(props);
      useImperativeHandle(ref, () => ({ onSubmit: () => 'submitted' }));
      return (
        <button className="Form" type="button" onClick={props.onSelectForm} />
      );
    }),
  };
});

vi.mock(
  '@plone/volto/components/manage/Multilingual/TranslationObject',
  () => ({
    default: (props) => {
      sourceProps(props);
      return (
        <button
          className="TranslationObject"
          type="button"
          onClick={props.onSelectForm}
        />
      );
    },
  }),
);

const schema = {
  title: 'Page',
  fieldsets: [],
  required: [],
  properties: {
    title: { type: 'string' },
    subjects: {
      type: 'array',
      multilingual_options: { language_independent: true },
    },
    blocks: { default: {} },
    blocks_layout: { default: { items: [] } },
  },
};

const translationObject = {
  '@id': '/en/page',
  '@type': 'Document',
  title: 'Page',
  subjects: ['plone'],
  blocks: {
    a: { '@type': 'title' },
    b: { '@type': 'slate', value: 'Text' },
    c: {},
  },
  blocks_layout: { items: ['a', 'b', 'c'] },
};

describe('getTranslationFormData', () => {
  it('copies the blocks of the item, with new ids', () => {
    const { blocks, blocks_layout } = getTranslationFormData({
      type: 'Document',
      schema,
      translationObject,
    });
    expect(blocks_layout.items).toHaveLength(2);
    expect(blocks_layout.items).not.toContain('a');
    expect(blocks_layout.items.map((id) => blocks[id])).toEqual([
      { '@type': 'title', block: blocks_layout.items[0], '@canonical': 'a' },
      {
        '@type': 'slate',
        value: 'Text',
        block: blocks_layout.items[1],
        '@canonical': 'b',
      },
    ]);
  });

  it('leaves the blocks of the item alone', () => {
    getTranslationFormData({ type: 'Document', schema, translationObject });
    expect(translationObject.blocks.a).toEqual({ '@type': 'title' });
  });

  it('copies the language independent fields, and not the others', () => {
    const data = getTranslationFormData({
      type: 'Document',
      schema,
      content: { '@id': '/de' },
      translationObject,
    });
    expect(data.subjects).toEqual(['plone']);
    expect(data).not.toHaveProperty('title');
    expect(data.parent).toEqual({ '@id': '/de' });
  });
});

describe('TranslateForm', () => {
  const store = mockStore({ intl: { locale: 'en', messages: {} } });
  const renderForm = (props = {}) => {
    const formRef = React.createRef();
    const result = render(
      <Provider store={store}>
        <TranslateForm
          type="Document"
          schema={schema}
          content={{ '@id': '/de' }}
          translationObject={translationObject}
          language="de"
          formRef={formRef}
          onSubmit={() => {}}
          pathname="/de/add"
          visual
          {...props}
        />
      </Provider>,
    );
    return { ...result, formRef };
  };

  beforeEach(() => {
    formProps.mockClear();
    sourceProps.mockClear();
  });

  it('renders the item being translated beside the form', () => {
    const { container } = renderForm();
    expect(
      container.querySelector(
        '#page-add-translation .source-object .TranslationObject',
      ),
    ).not.toBeNull();
    expect(
      container.querySelector(
        '#page-add-translation .new-translation #page-add .Form',
      ),
    ).not.toBeNull();
    expect(sourceProps.mock.calls.at(-1)[0].translationObject).toBe(
      translationObject,
    );
  });

  it('names the language of the translation', () => {
    const { getByText } = renderForm();
    expect(getByText('Translate to Deutsch')).not.toBeNull();
  });

  it('gives the form ref to Form, for the Save button of the view', () => {
    const { formRef } = renderForm();
    expect(formRef.current.onSubmit()).toBe('submitted');
  });

  it('starts with the data of the item being translated', () => {
    renderForm();
    const { formData } = formProps.mock.calls.at(-1)[0];
    expect(formData.subjects).toEqual(['plone']);
    expect(formData.blocks_layout.items).toHaveLength(2);
    expect(formData.parent).toEqual({ '@id': '/de' });
  });

  it('starts with the given initialFormData instead', () => {
    renderForm({ initialFormData: { title: 'Seite' } });
    expect(formProps.mock.calls.at(-1)[0].formData).toEqual({
      title: 'Seite',
    });
  });

  it('selects the form or the item being translated', () => {
    const { container } = renderForm();
    expect(formProps.mock.calls.at(-1)[0].isFormSelected).toBe(true);
    expect(sourceProps.mock.calls.at(-1)[0].isFormSelected).toBe(false);

    fireEvent.click(container.querySelector('.TranslationObject'));
    expect(formProps.mock.calls.at(-1)[0].isFormSelected).toBe(false);
    expect(sourceProps.mock.calls.at(-1)[0].isFormSelected).toBe(true);

    fireEvent.click(container.querySelector('.Form'));
    expect(formProps.mock.calls.at(-1)[0].isFormSelected).toBe(true);
  });
});
