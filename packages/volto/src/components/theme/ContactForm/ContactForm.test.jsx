import React from 'react';
import { render } from '@testing-library/react';
import configureStore from 'redux-mock-store';
import { Provider } from 'react-intl-redux';
import { MemoryRouter } from 'react-router-dom';
import { CookiesProvider } from 'react-cookie';
import ContactForm from './ContactForm';
import config from '@plone/volto/registry';

vi.mock('../../manage/Toolbar/Toolbar', () => ({
  default: vi.fn(() => <div id="Portal" />),
}));

vi.mock('@plone/volto/components/manage/Form');

const mockStore = configureStore();
describe('Contact form', () => {
  beforeEach(() => {
    config.settings.honeypotField = 'protected_1';
  });

  it('renders a contact form', () => {
    const store = mockStore({
      emailNotification: {
        error: {},
        loaded: false,
        loading: false,
      },
      intl: {
        locale: 'en',
        messages: {},
      },
      userSession: {},
      content: {},
    });
    const { container } = render(
      <Provider store={store}>
        <CookiesProvider>
          <MemoryRouter>
            <ContactForm />
            <div id="toolbar"></div>
          </MemoryRouter>
        </CookiesProvider>
      </Provider>,
    );

    expect(container).toMatchSnapshot();
  });

  it('renders a contact form with error message', () => {
    const store = mockStore({
      emailNotification: {
        error: {
          message: 'Error foo',
        },
        loaded: false,
        loading: false,
      },
      intl: {
        locale: 'en',
        messages: {},
      },
      userSession: {},
      content: {},
    });
    const { container } = render(
      <Provider store={store}>
        <CookiesProvider>
          <MemoryRouter>
            <ContactForm />
            <div id="toolbar"></div>
          </MemoryRouter>
        </CookiesProvider>
      </Provider>,
    );

    expect(container).toMatchSnapshot();
  });

  it('renders a contact form without honeypot field when honeypotField is empty', () => {
    config.settings.honeypotField = '';
    const store = mockStore({
      emailNotification: {
        error: {},
        loaded: false,
        loading: false,
      },
      intl: {
        locale: 'en',
        messages: {},
      },
      userSession: {},
      content: {},
    });
    const { container } = render(
      <Provider store={store}>
        <CookiesProvider>
          <MemoryRouter>
            <ContactForm />
            <div id="toolbar"></div>
          </MemoryRouter>
        </CookiesProvider>
      </Provider>,
    );

    expect(container.innerHTML).not.toContain('honeypot');
    expect(container.innerHTML).toContain('subject');
  });
});
