import React from 'react';
import { render, waitFor } from '@testing-library/react';
import configureStore from 'redux-mock-store';
import { Provider } from 'react-intl-redux';

import TextLineEdit from '@plone/volto/components/manage/TextLineEdit/TextLineEdit';
import DescriptionEdit from '../Description/Edit';
import TitleEdit from './Edit';

const mockStore = configureStore();

describe('Slate placeholder contrast outside the text block', () => {
  // These editors render an empty <div /> whenever `__SERVER__` is defined
  const isServer = window.__SERVER__;
  beforeAll(() => delete window.__SERVER__);
  afterAll(() => (window.__SERVER__ = isServer));

  it.each([
    ['title block', TitleEdit],
    ['description block', DescriptionEdit],
    ['text line', TextLineEdit],
  ])('renders the %s placeholder with accessible opacity', async (_, Edit) => {
    const store = mockStore({ intl: { locale: 'en', messages: {} } });
    const { container } = render(
      <Provider store={store}>
        <Edit
          properties={{}}
          metadata={{}}
          data={{}}
          selected={false}
          block="1234"
          index={0}
          blockNode={{ current: null }}
          onAddBlock={() => {}}
          onChangeBlock={() => {}}
          onChangeField={() => {}}
          onSelectBlock={() => {}}
          onDeleteBlock={() => {}}
          onFocusPreviousBlock={() => {}}
          onFocusNextBlock={() => {}}
        />
      </Provider>,
    );

    await waitFor(() => {
      expect(
        container.querySelector('[data-slate-placeholder="true"]'),
      ).toHaveStyle({ opacity: '0.65' });
    });
  });
});
