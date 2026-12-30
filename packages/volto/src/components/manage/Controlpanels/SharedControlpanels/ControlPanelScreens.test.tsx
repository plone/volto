/* eslint-disable no-template-curly-in-string */
import { render, screen } from '@testing-library/react';
import configureStore from 'redux-mock-store';
import { Provider } from 'react-intl-redux';
import { MemoryRouter } from 'react-router-dom';
import { useTranslate } from '@plone/controlpanels';
import ControlPanelScreens from './ControlPanelScreens';

const message = {
  id: 'controlpanels.test',
  defaultMessage: "Can't replace ${title} in {{count}} rules",
};

function Screen() {
  const t = useTranslate();
  return <p>{t(message, { count: 2 })}</p>;
}

function renderScreen(messages: Record<string, string>) {
  const store = configureStore()({ intl: { locale: 'en', messages } });
  render(
    <Provider store={store}>
      <MemoryRouter>
        <ControlPanelScreens>
          <Screen />
        </ControlPanelScreens>
      </MemoryRouter>
    </Provider>,
  );
}

describe('ControlPanelScreens', () => {
  it('keeps the braces that are text', () => {
    renderScreen({});

    expect(
      screen.getByText("Can't replace ${title} in 2 rules"),
    ).toBeInTheDocument();
  });

  it("translates with Volto's catalogs", () => {
    renderScreen({ [message.id]: "$'{title}' in {count} Regeln" });

    expect(screen.getByText('${title} in 2 Regeln')).toBeInTheDocument();
  });
});
