import apiMiddlewareFactory, { addExpandersToPath } from './api';
import { GET_CONTENT } from '@plone/volto/constants/ActionTypes';
import config from '@plone/volto/registry';

describe('api middleware helpers', () => {
  it('addExpandersToPath should work as expected', () => {
    config.settings.apiExpanders = [
      {
        match: '/',
        GET_CONTENT: ['mycustomexpander'],
      },
    ];

    const result = addExpandersToPath('/de/mypage', GET_CONTENT);
    expect(result).toEqual('/de/mypage?expand=mycustomexpander');
  });
  it('addExpandersToPath - Custom expander from settings, with expander (translation) already present (multilingual) in query', () => {
    config.settings.apiExpanders = [
      {
        match: '/',
        GET_CONTENT: ['mycustomexpander'],
      },
    ];

    const result = addExpandersToPath(
      '/de/mypage?expand=translations',
      GET_CONTENT,
      false,
      true,
    );
    expect(result).toEqual('/de/mypage?expand=translations,mycustomexpander');
  });
  it('addExpandersToPath - translations expander removed when the site is not multilingual', () => {
    config.settings.apiExpanders = [
      {
        match: '/',
        GET_CONTENT: ['breadcrumbs', 'translations'],
      },
    ];

    const result = addExpandersToPath('/de/mypage', GET_CONTENT, true, false);
    expect(result).toEqual('/de/mypage?expand=breadcrumbs');
  });
  it('addExpandersToPath - translations expander kept when the site is multilingual', () => {
    config.settings.apiExpanders = [
      {
        match: '/',
        GET_CONTENT: ['breadcrumbs', 'translations'],
      },
    ];

    const result = addExpandersToPath('/de/mypage', GET_CONTENT, true, true);
    expect(result).toEqual('/de/mypage?expand=breadcrumbs,translations');
  });
  it('addExpandersToPath - translations expander kept while the site data is not loaded', () => {
    config.settings.apiExpanders = [
      {
        match: '/',
        GET_CONTENT: ['breadcrumbs', 'translations'],
      },
    ];

    const result = addExpandersToPath(
      '/de/mypage',
      GET_CONTENT,
      true,
      undefined,
    );
    expect(result).toEqual('/de/mypage?expand=breadcrumbs,translations');
  });
  it('addExpandersToPath - Path not matching', () => {
    config.settings.apiExpanders = [
      {
        match: '/de/otherpath',
        GET_CONTENT: ['mycustomexpander'],
      },
    ];

    const result = addExpandersToPath('/de/mypage', GET_CONTENT);
    expect(result).toEqual('/de/mypage');
  });
  it('addExpandersToPath - Path not matching, preserve query', () => {
    config.settings.apiExpanders = [
      {
        match: '/de/otherpath',
        GET_CONTENT: ['mycustomexpander'],
      },
    ];

    const result = addExpandersToPath(
      '/de/mypage/@navigation?expand.navigation.depth=3',
      GET_CONTENT,
    );
    expect(result).toEqual('/de/mypage/@navigation?expand.navigation.depth=3');
  });
  it('addExpandersToPath - Path matching, preserve query', () => {
    config.settings.apiExpanders = [
      {
        match: '/de/mypage',
        GET_CONTENT: ['mycustomexpander', 'mycustomexpander2'],
      },
    ];

    const result = addExpandersToPath(
      '/de/mypage/@navigation?expand.navigation.depth=3',
      GET_CONTENT,
    );
    expect(result).toEqual(
      '/de/mypage/@navigation?expand=mycustomexpander,mycustomexpander2&expand.navigation.depth=3',
    );
  });
  it('addExpandersToPath - Path matching, preserve query with multiple', () => {
    config.settings.apiExpanders = [
      {
        match: '/de/mypage',
        GET_CONTENT: ['mycustomexpander', 'mycustomexpander2'],
      },
    ];

    const result = addExpandersToPath(
      '/de/mypage/@navigation?expand.navigation.depth=3&expand.other=2',
      GET_CONTENT,
    );
    expect(result).toEqual(
      '/de/mypage/@navigation?expand=mycustomexpander,mycustomexpander2&expand.navigation.depth=3&expand.other=2',
    );
  });
  it('addExpandersToPath - Path not matching, preserve encoded query', () => {
    config.settings.apiExpanders = [
      {
        match: '/de/otherpath',
        GET_CONTENT: ['mycustomexpander'],
      },
    ];

    const result = addExpandersToPath('/de/mypage?query=a%26b', GET_CONTENT);
    expect(result).toEqual('/de/mypage?query=a%26b');
  });
  it('addExpandersToPath - Path matching, preserve encoded query', () => {
    config.settings.apiExpanders = [
      {
        match: '/de/mypage',
        GET_CONTENT: ['mycustomexpander'],
      },
    ];

    const result = addExpandersToPath('/de/mypage?query=a%26b', GET_CONTENT);
    expect(result).toEqual('/de/mypage?expand=mycustomexpander&query=a%26b');
  });
  it('addExpandersToPath - Two custom expanders from settings', () => {
    config.settings.apiExpanders = [
      {
        match: '/',
        GET_CONTENT: ['mycustomexpander', 'mycustomexpander2'],
      },
    ];

    const result = addExpandersToPath('/de/mypage', GET_CONTENT);
    // No need to stringify
    expect(result).toEqual(
      '/de/mypage?expand=mycustomexpander,mycustomexpander2',
    );
  });
  it('addExpandersToPath - Two custom expanders from settings, expansion nested (with dots notation) present', () => {
    config.settings.apiExpanders = [
      {
        match: '/',
        GET_CONTENT: ['mycustomexpander', 'mycustomexpander2'],
      },
    ];

    const result = addExpandersToPath(
      '/de/mypage/@navigation?expand.navigation.depth=3',
      GET_CONTENT,
    );
    // No need to stringify
    expect(result).toEqual(
      '/de/mypage/@navigation?expand=mycustomexpander,mycustomexpander2&expand.navigation.depth=3',
    );
  });
  it('addExpandersToPath - Two custom expanders from settings, query present ', () => {
    config.settings.apiExpanders = [
      {
        match: '/',
        GET_CONTENT: ['mycustomexpander', 'mycustomexpander2'],
      },
    ];

    const result = addExpandersToPath(
      '/de/mypage/@navigation?expand.navigation.depth=3&someotherquery=1',
      GET_CONTENT,
    );
    // No need to stringify
    expect(result).toEqual(
      '/de/mypage/@navigation?expand=mycustomexpander,mycustomexpander2&expand.navigation.depth=3&someotherquery=1',
    );
  });
  it('addExpandersToPath - Two custom expanders from settings, a list parameter present', () => {
    config.settings.apiExpanders = [
      {
        match: '/',
        GET_CONTENT: ['mycustomexpander', 'mycustomexpander2'],
      },
    ];

    const result = addExpandersToPath(
      '/de/mypage/@navigation?expand.navigation.depth=3&someotherquery=1&someotherquery=2',
      GET_CONTENT,
    );
    // No need to stringify
    expect(result).toEqual(
      '/de/mypage/@navigation?expand=mycustomexpander,mycustomexpander2&expand.navigation.depth=3&someotherquery=1&someotherquery=2',
    );
  });
  it('addExpandersToPath - Two custom expanders from settings, a list parameter present, and a translation expand already in query', () => {
    config.settings.apiExpanders = [
      {
        match: '/',
        GET_CONTENT: ['mycustomexpander', 'mycustomexpander2'],
      },
    ];

    const result = addExpandersToPath(
      '/de/mypage/@navigation?expand=translations&expand.navigation.depth=3&someotherquery=1&someotherquery=2',
      GET_CONTENT,
      false,
      true,
    );
    // No need to stringify
    expect(result).toEqual(
      '/de/mypage/@navigation?expand=translations,mycustomexpander,mycustomexpander2&expand.navigation.depth=3&someotherquery=1&someotherquery=2',
    );
  });
  it('addExpandersToPath - Two custom expanders from settings, a list parameter present, and a two expand present already in query', () => {
    config.settings.apiExpanders = [
      {
        match: '/',
        GET_CONTENT: ['mycustomexpander', 'mycustomexpander2'],
      },
    ];

    const result = addExpandersToPath(
      '/de/mypage/@navigation?expand=translations,secondexpand&expand.navigation.depth=3&someotherquery=1&someotherquery=2',
      GET_CONTENT,
    );
    // No need to stringify
    expect(result).toEqual(
      '/de/mypage/@navigation?expand=translations,secondexpand,mycustomexpander,mycustomexpander2&expand.navigation.depth=3&someotherquery=1&someotherquery=2',
    );
  });
  it('addExpandersToPath - navigation expander with querystring - no querystring from original request', () => {
    config.settings.apiExpanders = [
      {
        match: '/',
        GET_CONTENT: ['navigation'],
        querystring: {
          'expand.navigation.depth': 3,
        },
      },
    ];

    const result = addExpandersToPath('/de/mypage', GET_CONTENT);
    // No need to stringify
    expect(result).toEqual(
      '/de/mypage?expand=navigation&expand.navigation.depth=3',
    );
  });
  it('addExpandersToPath - navigation expander with several querystrings - no querystring from original request', () => {
    config.settings.apiExpanders = [
      {
        match: '/',
        GET_CONTENT: ['navigation'],
        querystring: {
          'expand.navigation.depth': 3,
          'expand.navigation.coolness': 1,
        },
      },
    ];

    const result = addExpandersToPath('/de/mypage', GET_CONTENT);
    // No need to stringify
    expect(result).toEqual(
      '/de/mypage?expand=navigation&expand.navigation.coolness=1&expand.navigation.depth=3',
    );
  });
  it('addExpandersToPath - navigation expander with querystring - querystring present from original request', () => {
    config.settings.apiExpanders = [
      {
        match: '/',
        GET_CONTENT: ['navigation'],
        querystring: {
          'expand.navigation.depth': 3,
        },
      },
    ];

    const result = addExpandersToPath(
      '/de/mypage?someotherquery=1&someotherquery=2',
      GET_CONTENT,
    );
    // No need to stringify
    expect(result).toEqual(
      '/de/mypage?expand=navigation&expand.navigation.depth=3&someotherquery=1&someotherquery=2',
    );
  });
  it('addExpandersToPath - navigation expander with several querystrings - querystring present from original request', () => {
    config.settings.apiExpanders = [
      {
        match: '/',
        GET_CONTENT: ['navigation'],
        querystring: {
          'expand.navigation.depth': 3,
          'expand.navigation.coolness': 1,
        },
      },
    ];

    const result = addExpandersToPath(
      '/de/mypage?someotherquery=1&someotherquery=2',
      GET_CONTENT,
    );
    // No need to stringify
    expect(result).toEqual(
      '/de/mypage?expand=navigation&expand.navigation.coolness=1&expand.navigation.depth=3&someotherquery=1&someotherquery=2',
    );
  });

  it('addExpandersToPath - inherit expander merged using querystring as a function', () => {
    config.settings.apiExpanders = [
      {
        match: '/',
        GET_CONTENT: ['navigation'],
        querystring: {
          'expand.navigation.depth': 3,
          'expand.navigation.coolness': 1,
        },
      },
      {
        match: '/',
        GET_CONTENT: ['inherit'],
        querystring: {
          'expand.inherit.behaviors':
            'voltolighttheme.header,voltolighttheme.theme,voltolighttheme.footer',
        },
      },
      {
        match: '/',
        GET_CONTENT: ['inherit'],
        querystring: (config, querystring) => {
          if (querystring['expand.inherit.behaviors']) {
            return {
              'expand.inherit.behaviors': querystring[
                'expand.inherit.behaviors'
              ].concat(',', 'plonegovbr.socialmedia.settings'),
            };
          } else {
            return {
              'expand.inherit.behaviors': 'plonegovbr.socialmedia.settings',
            };
          }
        },
      },
    ];

    const result = addExpandersToPath(
      '/de/mypage?someotherquery=1&someotherquery=2',
      GET_CONTENT,
    );

    expect(result).toEqual(
      '/de/mypage?expand=navigation,inherit&expand.inherit.behaviors=voltolighttheme.header,voltolighttheme.theme,voltolighttheme.footer,plonegovbr.socialmedia.settings&expand.navigation.coolness=1&expand.navigation.depth=3&someotherquery=1&someotherquery=2',
    );
  });
});

describe('api middleware', () => {
  const getState = () => ({
    userSession: { token: null },
    content: { uploadedFiles: 0, get: { error: null } },
    site: { data: {} },
    apierror: { connectionRefused: false },
    intl: { locale: 'en' },
  });

  const dispatchGetContent = async (result) => {
    config.settings.apiExpanders = [];
    config.settings.actions_raising_api_errors = [GET_CONTENT];
    config.settings.supportedLanguages = ['en'];
    const api = { get: vi.fn(() => Promise.resolve(result)) };
    const next = vi.fn();
    await apiMiddlewareFactory(api)({ dispatch: vi.fn(), getState })(next)({
      type: GET_CONTENT,
      request: { op: 'get', path: '/accessibility-info' },
    });
    await new Promise((resolve) => setTimeout(resolve, 0));
    return next.mock.calls.map(([action]) => action);
  };

  it('GET_CONTENT with content succeeds', async () => {
    const content = { '@id': 'http://localhost:8080/Plone/page' };
    const actions = await dispatchGetContent(content);
    expect(actions[1]).toEqual({
      type: `${GET_CONTENT}_SUCCESS`,
      result: content,
    });
  });

  it('GET_CONTENT with the HTML of a browser view fails with a 404', async () => {
    const actions = await dispatchGetContent('<!doctype html><html></html>');
    expect(actions[1]).toEqual({
      type: `${GET_CONTENT}_FAIL`,
      error: { status: 404, message: 'Not Found' },
    });
  });

  it('GET_CONTENT with an unparsed body fails with a 404', async () => {
    const actions = await dispatchGetContent({});
    expect(actions[1].type).toEqual(`${GET_CONTENT}_FAIL`);
    expect(actions[1].error.status).toEqual(404);
  });
});
