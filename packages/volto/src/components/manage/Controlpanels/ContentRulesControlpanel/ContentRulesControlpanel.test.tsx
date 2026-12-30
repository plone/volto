import { render, screen } from '@testing-library/react';
import configureStore from 'redux-mock-store';
import { Provider } from 'react-intl-redux';
import { MemoryRouter, Route, Switch } from 'react-router-dom';
import ContentRulesControlpanel from './ContentRulesControlpanel';
import RulesRedirect from './RulesRedirect';

const api = vi.hoisted(() => ({ get: vi.fn() }));
vi.mock('@plone/volto/helpers/Api/Api', () => ({
  default: class {
    get = api.get;
  },
}));
vi.mock('@plone/volto/components/manage/Toolbar/Toolbar', () => ({
  default: () => <div />,
}));

const PANEL = '/@controlpanels/content-rules';
const EVENT = 'zope.lifecycleevent.interfaces.IObjectModifiedEvent';

function answer(path: string) {
  const answers: Record<string, unknown> = {
    [PANEL]: {
      items: [
        [
          {
            id: 'rule-1',
            title: 'Tell the editors',
            description: '',
            enabled: true,
            assigned: false,
            trigger: EVENT,
          },
        ],
      ],
    },
    [`${PANEL}/rule-1`]: {
      '@id': `http://localhost${PANEL}/rule-1`,
      id: 'rule-1',
      title: 'Tell the editors',
      description: '',
      enabled: true,
      stop: false,
      cascading: false,
      event: 'Object modified',
      conditions: [],
      actions: [],
      addable_conditions: [],
      addable_actions: [],
      assignments: [],
    },
    '/@vocabularies/plone.contentrules.events': {
      items: [{ token: EVENT, title: 'Object modified' }],
    },
  };
  const [service] = path.split('?');
  return service in answers
    ? Promise.resolve(answers[service])
    : Promise.reject({ status: 404 });
}

function renderAt(path: string, token: string | null = 'token') {
  const store = configureStore()({
    intl: { locale: 'en', messages: {} },
    userSession: { token },
  });
  render(
    <Provider store={store}>
      <MemoryRouter initialEntries={[path]}>
        <Switch>
          <Route path="/**/login" />
          <Route path="/controlpanel/content-rules/:id?">
            <ContentRulesControlpanel />
          </Route>
          <Route path="/controlpanel/rules/:id?">
            <RulesRedirect />
          </Route>
        </Switch>
        <Route
          render={({ location }) => (
            <output data-testid="path">{location.pathname}</output>
          )}
        />
        <div id="toolbar" />
      </MemoryRouter>
    </Provider>,
  );
}

const currentPath = () => screen.getByTestId('path').textContent;

describe('ContentRulesControlpanel', () => {
  beforeEach(() => {
    api.get.mockReset().mockImplementation(answer);
  });

  it("lists the rules through Volto's Api", async () => {
    renderAt('/controlpanel/content-rules');

    const row = await screen.findByRole('row', { name: /Tell the editors/ });
    expect(row).toHaveAttribute(
      'data-href',
      '/controlpanel/content-rules/rule-1',
    );
  });

  it('shows a rule', async () => {
    renderAt('/controlpanel/content-rules/rule-1');

    expect(
      await screen.findByRole('heading', { name: /Tell the editors/ }),
    ).toBeInTheDocument();
  });

  it.each([
    ['', ''],
    ['/add', ''],
    ['/rule-1/configure', '/rule-1'],
    ['/rule-1/edit', '/rule-1'],
  ])('redirects the old /controlpanel/rules%s', (old, path) => {
    renderAt(`/controlpanel/rules${old}`);

    expect(currentPath()).toBe(`/controlpanel/content-rules${path}`);
  });

  it('sends anonymous users to the login', () => {
    renderAt('/controlpanel/content-rules', null);

    expect(currentPath()).toBe('/controlpanel/content-rules/login');
    expect(api.get).not.toHaveBeenCalled();
  });
});
