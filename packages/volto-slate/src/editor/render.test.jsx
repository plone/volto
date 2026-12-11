import React from 'react';
import { Provider } from 'react-intl-redux';
import configureStore from 'redux-mock-store';
import { render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import config from '@plone/volto/registry';
import { renderLinkElement } from './render';

const mockStore = configureStore();

const H2 = renderLinkElement('h2');

const renderHeading = (token) =>
  render(
    <Provider
      store={mockStore({
        userSession: { token },
        intl: { locale: 'en', messages: {} },
      })}
    >
      <MemoryRouter>
        <H2 attributes={{ id: 'my-heading' }} mode="view">
          My heading
        </H2>
      </MemoryRouter>
    </Provider>,
  );

beforeAll(() => {
  config.settings.slate = { useLinkedHeadings: true };
});

describe('renderLinkElement', () => {
  it('keeps the heading out of the Tab order for anonymous users', () => {
    const { container } = renderHeading(null);

    expect(container.querySelector('h2#my-heading')).toHaveAttribute(
      'tabindex',
      '-1',
    );
  });

  it('keeps the linked heading out of the Tab order for logged in users', () => {
    const { container } = renderHeading('a-token');

    expect(container.querySelector('h2#my-heading')).toHaveAttribute(
      'tabindex',
      '-1',
    );
    expect(container.querySelector('h2#my-heading a.anchor')).toHaveAttribute(
      'tabindex',
      '-1',
    );
  });
});
