import { render, screen } from '@testing-library/react';
import configureStore from 'redux-mock-store';
import { Provider } from 'react-intl-redux';
import { MemoryRouter } from 'react-router-dom';
import Rules from './Rules';

const api = vi.hoisted(() => ({ get: vi.fn() }));
vi.mock('@plone/volto/helpers/Api/Api', () => ({
  default: class {
    get = api.get;
  },
}));
vi.mock('@plone/volto/components/manage/Toolbar/Toolbar', () => ({
  default: () => <div />,
}));

const EVENT = 'zope.lifecycleevent.interfaces.IObjectModifiedEvent';

describe('Rules', () => {
  it('shows the rules of the folder, and the ones from above', async () => {
    api.get.mockImplementation((path: string) => {
      if (path === '/blog/@content-rules') {
        return Promise.resolve({
          'content-rules': {
            assigned_rules: [
              {
                id: 'rule-1',
                title: 'Tell the editors',
                trigger: EVENT,
                bubbles: true,
                enabled: true,
                global_enabled: true,
              },
            ],
            acquired_rules: [
              {
                id: 'rule-2',
                title: 'Log everything',
                trigger: EVENT,
                enabled: true,
                url: 'http://localhost/@@manage-content-rules',
              },
            ],
            assignable_rules: [],
          },
        });
      }
      return Promise.resolve(
        path === '/blog' ? { '@id': 'http://localhost/blog' } : { items: [] },
      );
    });
    const store = configureStore()({
      intl: { locale: 'en', messages: {} },
      content: { data: { title: 'Blog' } },
      userSession: { token: 'token' },
    });
    render(
      <Provider store={store}>
        <MemoryRouter initialEntries={['/blog/rules']}>
          <Rules />
          <div id="toolbar" />
        </MemoryRouter>
      </Provider>,
    );

    expect(
      await screen.findByRole('link', { name: 'Tell the editors' }),
    ).toHaveAttribute('href', '/controlpanel/content-rules/rule-1');
    expect(
      screen.getByRole('link', { name: 'Log everything' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Blog');
  });
});
