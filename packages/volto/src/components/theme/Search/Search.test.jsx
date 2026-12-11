import React from 'react';
import { render } from '@testing-library/react';
import configureStore from 'redux-mock-store';
import { Provider } from 'react-intl-redux';
import { MemoryRouter } from 'react-router-dom';
import { CookiesProvider } from 'react-cookie';

import config from '@plone/volto/registry';
import SearchPage, { __test__ as Search } from './Search';

const mockStore = configureStore();

vi.mock('../../manage/Toolbar/Toolbar', () => ({
  default: vi.fn(() => <div id="Portal" />),
}));

vi.mock('./SearchTags', () => ({
  default: vi.fn(() => <div id="search-tags" />),
}));

describe('Search', () => {
  it('renders an empty search component', () => {
    const store = mockStore({
      search: {
        loaded: false,
        items: [],
      },
      intl: {
        locale: 'en',
        messages: {},
      },
    });
    const { container } = render(
      <Provider store={store}>
        <CookiesProvider>
          <MemoryRouter initialEntries={['/search?SearchableText=blog']}>
            <Search />
            <div id="toolbar"></div>
          </MemoryRouter>
        </CookiesProvider>
      </Provider>,
    );

    expect(container).toMatchSnapshot();
  });

  it('renders a search component', () => {
    const store = mockStore({
      search: {
        loaded: true,
        items: [
          {
            '@id': '/blog',
            '@type': 'Folder',
            title: 'Blog',
            description: 'My blog',
          },
        ],
      },
      intl: {
        locale: 'en',
        messages: {},
      },
    });
    const { container } = render(
      <Provider store={store}>
        <CookiesProvider>
          <MemoryRouter initialEntries={['/search?SearchableText=blog']}>
            <Search />
            <div id="toolbar"></div>
          </MemoryRouter>
        </CookiesProvider>
      </Provider>,
    );

    expect(container).toMatchSnapshot();
  });
});

describe('Search on a multilingual site', () => {
  /** The @search request the page makes when it loads the given URL. */
  const searchRequest = (pathname, search, locale, multilingual = true) => {
    const dispatch = vi.fn((action) => action);
    const [{ promise }] = SearchPage.reduxAsyncConnect;
    promise({
      location: { pathname, search },
      store: {
        dispatch,
        getState: () => ({
          intl: { locale },
          site: { data: { features: { multilingual } } },
        }),
      },
    });
    return dispatch.mock.calls[0][0].request.path;
  };

  let originalSettings;

  beforeEach(() => {
    originalSettings = config.settings;
    config.settings = {
      ...originalSettings,
      supportedLanguages: ['en', 'it'],
    };
  });

  afterEach(() => {
    config.settings = originalSettings;
  });

  it('searches in the language of the path', () => {
    expect(
      searchRequest('/it/search', '?SearchableText=plone', 'en'),
    ).toContain('Language=it');
  });

  it('searches in the current language on /search', () => {
    expect(searchRequest('/search', '?SearchableText=plone', 'it')).toContain(
      'Language=it',
    );
  });

  it('keeps a Language from the query string', () => {
    const path = searchRequest(
      '/it/search',
      '?SearchableText=plone&Language=en',
      'it',
    );
    expect(path).toContain('Language=en');
    expect(path).not.toContain('Language=it');
  });

  it('searches all languages on a site that is not multilingual', () => {
    expect(
      searchRequest('/search', '?SearchableText=plone', 'it', false),
    ).not.toContain('Language');
  });
});
