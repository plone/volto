import { render, screen } from '@testing-library/react';
import configureStore from 'redux-mock-store';
import { Provider } from 'react-intl-redux';
import { MemoryRouter, Route, Switch } from 'react-router-dom';
import UsersGroupsControlpanel from './UsersGroupsControlpanel';
import UsersGroupsRedirect from './UsersGroupsRedirect';

const api = vi.hoisted(() => ({ get: vi.fn() }));
vi.mock('@plone/volto/helpers/Api/Api', () => ({
  default: class {
    get = api.get;
  },
}));
vi.mock('@plone/volto/components/manage/Toolbar/Toolbar', () => ({
  default: () => <div />,
}));
vi.mock('jwt-decode', () => ({ jwtDecode: () => ({ sub: 'jane' }) }));

const user = (id: string, fullname: string, roles: string[]) => ({
  '@id': `/@users/${id}`,
  id,
  username: id,
  fullname,
  email: `${id}@example.com`,
  roles,
  groups: { items: [], items_total: 0 },
});

let viewerRoles: string[];

/** What plone.restapi answers, for a site with two users and one group. */
function answer(path: string) {
  const [service] = path.split('?');
  const jane = user('jane', 'Jane Manager', viewerRoles);
  const answers: Record<string, unknown> = {
    '/': { '@type': 'Plone Site' },
    '/@users/jane': jane,
    '/@users': {
      items: [jane, user('max', 'Max Member', ['Member'])],
      items_total: 2,
    },
    '/@groups': [
      {
        '@id': '/@groups/teachers',
        id: 'teachers',
        groupname: 'teachers',
        title: 'Teachers',
        description: '',
        email: '',
        roles: [],
        members: { items: [], items_total: 0 },
      },
    ],
    '/@roles': [{ id: 'Manager', title: 'Manager' }],
    '/@userschema': { fieldsets: [], properties: {}, required: [] },
    '/@controlpanels/usergroup': { data: {} },
    '/@controlpanels/security': { data: {} },
  };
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
          <Route path="/controlpanel/users-groups/:section?/:id?">
            <UsersGroupsControlpanel />
          </Route>
          <Route path="/controlpanel/:panel(users|groups|usergroupmembership)">
            <UsersGroupsRedirect />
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

describe('UsersGroupsControlpanel', () => {
  beforeEach(() => {
    viewerRoles = ['Manager'];
    api.get.mockReset().mockImplementation(answer);
  });

  it("lists the users through Volto's Api", async () => {
    renderAt('/controlpanel/users-groups/users');

    expect(await screen.findByText('Max Member')).toBeInTheDocument();
  });

  it('opens the users without a section', async () => {
    renderAt('/controlpanel/users-groups');

    expect(currentPath()).toBe('/controlpanel/users-groups/users');
    expect(await screen.findByText('Max Member')).toBeInTheDocument();
  });

  it.each([
    ['users', 'users'],
    ['groups', 'groups'],
    ['usergroupmembership', 'memberships'],
  ])('redirects the old /controlpanel/%s', (old, section) => {
    renderAt(`/controlpanel/${old}`);

    expect(currentPath()).toBe(`/controlpanel/users-groups/${section}`);
  });

  it('is only for administrators', async () => {
    viewerRoles = ['Member', 'Editor'];
    renderAt('/controlpanel/users-groups/users');

    expect(await screen.findByText('Unauthorized')).toBeInTheDocument();
    expect(screen.queryByText('Max Member')).not.toBeInTheDocument();
  });

  it('sends anonymous users to the login', () => {
    renderAt('/controlpanel/users-groups/users', null);

    expect(currentPath()).toBe('/controlpanel/users-groups/users/login');
    expect(api.get).not.toHaveBeenCalled();
  });

  it('says when the users could not be loaded', async () => {
    api.get.mockRejectedValue({ status: 500 });
    renderAt('/controlpanel/users-groups/users');

    expect(
      await screen.findByText('The users and groups could not be loaded.'),
    ).toBeInTheDocument();
  });
});
