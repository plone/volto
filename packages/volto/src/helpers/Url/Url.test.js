import config from '@plone/volto/registry';

import {
  flattenToAppURL,
  flattenHTMLToAppURL,
  stripQuerystring,
  toPublicURL,
  getBaseUrl,
  getView,
  isCmsUi,
  isInternalURL,
  isUrl,
  getFieldURL,
  normalizeUrl,
  removeProtocol,
  addAppURL,
  expandToBackendURL,
  checkAndNormalizeUrl,
  normaliseMail,
  normalizeTelephone,
  flattenScales,
  addSubpathPrefix,
  resolveResourceUrl,
  stripSubpathPrefix,
} from './Url';

beforeEach(() => {
  config.settings.apiSuffix = undefined;
  config.settings.legacyTraverse = false;
});

const { settings } = config;

describe('Url', () => {
  describe('getBaseUrl', () => {
    it('can remove a view name from an absolute url', () => {
      expect(getBaseUrl('http://localhost/edit')).toBe('http://localhost');
    });
    it('can remove a view name from a relative url', () => {
      expect(getBaseUrl('/contents')).toBe('');
    });
    it('can remove a view name from a relative url', () => {
      expect(getBaseUrl('/edit')).toBe('');
    });
    it('can remove a view name from a relative url', () => {
      expect(getBaseUrl('/register')).toBe('');
    });
    it('can remove a view name from a relative url', () => {
      expect(getBaseUrl('/passwordreset')).toBe('');
    });
    it('can remove a view name from a relative url', () => {
      expect(getBaseUrl('/passwordreset/token')).toBe('');
    });
    it('can remove a view name from a controlpanel url', () => {
      expect(getBaseUrl('/controlpanel/date-time')).toBe('');
    });
    it('it does not match inner parts, only last ones', () => {
      expect(getBaseUrl('/bla/doh/history/doh/bla')).toBe(
        '/bla/doh/history/doh/bla',
      );
    });
    it('it does not match inner parts, only last ones II', () => {
      expect(getBaseUrl('/bla/doh/sharing-my-test/doh/bla')).toBe(
        '/bla/doh/sharing-my-test/doh/bla',
      );
    });
    it('does nothing if no url is undefined', () => {
      expect(getBaseUrl(undefined)).toBe(undefined);
    });
    it('return empty string if no url is empty string', () => {
      expect(getBaseUrl('')).toBe('');
    });
    it('return a null/undefined mailto address ', () => {
      expect(normaliseMail(null)).toBe('mailto:null');
      expect(normaliseMail(undefined)).toBe('mailto:undefined');
    });
    it('return a null/undefined telephone number', () => {
      expect(normalizeTelephone(null)).toBe('tel:null');
      expect(normalizeTelephone(undefined)).toBe('tel:undefined');
    });
    it('null returns an invalid link', () => {
      expect(checkAndNormalizeUrl(null).isValid).toBe(false);
    });
  });

  describe('getView', () => {
    it('can get the edit view from the url', () => {
      expect(getView('http://localhost/edit')).toBe('edit');
    });

    it('can get the view view from the url', () => {
      expect(getView('http://localhost/my-blog')).toBe('view');
    });
  });

  describe('flattenToAppURL', () => {
    it('flattens a given URL to the app URL', () => {
      expect(flattenToAppURL(`${settings.apiPath}/edit`)).toBe('/edit');
    });

    it('does not fail if url is undefined', () => {
      expect(flattenToAppURL()).toBe(undefined);
    });

    it('flattens a given URL to the app URL, with settings.internalApiPath', () => {
      const url = 'http://plone:8080/Plone/something';
      const saved = settings.internalApiPath;
      settings.internalApiPath = 'http://plone:8080/Plone';
      expect(flattenToAppURL(url)).toBe('/something');
      settings.internalApiPath = saved;
    });
  });

  describe('stripQuerystring', () => {
    it('returns stripped URL given a URL with a querystring', () => {
      expect(stripQuerystring('/content?search=test')).toBe('/content');
    });
  });

  describe('toPublicURL', () => {
    it('returns public URL given the app URL', () => {
      const savedPublicURL = settings.publicURL;
      settings.publicURL = 'https://plone.org';
      expect(toPublicURL('/section/content')).toBe(
        'https://plone.org/section/content',
      );
      settings.publicURL = savedPublicURL;
    });

    it('returns public URL given the content @id while in dev mode', () => {
      const savedPublicURL = settings.publicURL;
      const savedApiPath = settings.apiPath;
      settings.publicURL = 'https://plone.org';
      settings.apiPath = 'http://localhost:3000/api';
      expect(toPublicURL('http://localhost:3000/api/section/content')).toBe(
        'https://plone.org/section/content',
      );
      settings.publicURL = savedPublicURL;
      settings.apiPath = savedApiPath;
    });

    it('returns public URL given the content @id while in dev mode', () => {
      const savedPublicURL = settings.publicURL;
      const savedApiPath = settings.apiPath;
      settings.publicURL = 'https://plone.org';
      settings.apiPath = 'https://plone.org/api';
      expect(toPublicURL('https://plone.org/api/section/content')).toBe(
        'https://plone.org/section/content',
      );
      settings.publicURL = savedPublicURL;
      settings.apiPath = savedApiPath;
    });
  });

  describe('isCmsUi', () => {
    [...settings.nonContentRoutes, '/controlpanel/mypanel'].forEach((route) => {
      if (typeof route === 'string') {
        if (settings.nonContentRoutesPublic.includes(route)) {
          it(`matches non-content-route-public ${route}`, () => {
            expect(isCmsUi(route)).toBe(false);
          });
        } else {
          it(`matches non-content-route ${route}`, () => {
            expect(isCmsUi(`/mycontent/${route}`)).toBe(true);
          });
        }
      }
    });

    it('returns false on non-cms-ui views', () => {
      expect(isCmsUi('/mycontent')).toBe(false);
    });

    it('returns true on non content routes', () => {
      expect(isCmsUi('/mycontent/historyview')).toBe(true);
    });

    it('returns false on public non content routes', () => {
      expect(isCmsUi('/mycontent/login')).toBe(false);
    });
  });

  describe('flattenHTMLToAppURL', () => {
    it('flattens all occurrences of the api URL from an html snippet', () => {
      const html = `<a href="${settings.apiPath}/foo/bar">An internal link</a><a href="${settings.apiPath}/foo/baz">second link</a>`;
      expect(flattenHTMLToAppURL(html)).toBe(
        '<a href="/foo/bar">An internal link</a><a href="/foo/baz">second link</a>',
      );
    });

    it('flattens all occurrences of the api URL from an html snippet, with settings.internalApiPath', () => {
      const html = `<a href="http://plone:8080/Plone/foo/bar">An internal link</a><a href="http://plone:8080/Plone/foo/baz">second link</a>`;
      const saved = settings.internalApiPath;
      settings.internalApiPath = 'http://plone:8080/Plone';
      expect(flattenHTMLToAppURL(html)).toBe(
        '<a href="/foo/bar">An internal link</a><a href="/foo/baz">second link</a>',
      );
      settings.internalApiPath = saved;
    });
  });
  describe('isInternalURL', () => {
    it('tells if an URL from API is internal or not', () => {
      const href = `${settings.apiPath}/foo/bar`;
      expect(isInternalURL(href)).toBe(true);
    });
    it('tells if an URL from APP is internal or not', () => {
      const href = `${settings.publicURL}`;
      expect(isInternalURL(href)).toBe(true);
    });
    it('tells if an URL from APP is internal or not 2', () => {
      const href = `${settings.publicURL}/foo/bar`;
      expect(isInternalURL(href)).toBe(true);
    });
    it('tells if an URL is internal or not, with settings.internalApiPath', () => {
      const href = `http://plone:8080/Plone/foo/bar`;
      const saved = settings.internalApiPath;
      settings.internalApiPath = 'http://plone:8080/Plone';
      expect(isInternalURL(href)).toBe(true);
      settings.internalApiPath = saved;
    });
    it('tells if an URL is external if settings.internalApiPath is empty', () => {
      const href = `http://google.com`;
      const saved = settings.internalApiPath;
      settings.internalApiPath = '';
      expect(isInternalURL(href)).toBe(false);
      settings.internalApiPath = saved;
    });

    it('tells if an URL is internal if it is an anchor', () => {
      const href = '#anchor';
      expect(isInternalURL(href)).toBe(true);
    });
    it('tells if an URL is internal if a root relative path', () => {
      const href = '/';
      expect(isInternalURL(href)).toBe(true);
    });
    it('tells if an URL is internal if a relative path', () => {
      const href = './../';
      expect(isInternalURL(href)).toBe(true);
    });
    it('Behave if URL is not a string', () => {
      const href = null;
      expect(isInternalURL(href)).toBe(null);
    });
    it('Behave if URL is not a string II', () => {
      const href = undefined;
      expect(isInternalURL(href)).toBe(undefined);
    });
    it('tells if an  URL is external if settings.externalroutes is present.', () => {
      const url = `https://localhost:3000/fb/my-page/contents`;
      const blacklistedurl = '/blacklisted';
      settings.externalRoutes = [
        { title: 'My Page', match: '/fb' },
        '/blacklisted',
      ];
      settings.publicURL = 'https://localhost:3000';
      expect(isInternalURL(url)).toBe(false);
      expect(isInternalURL(blacklistedurl)).toBe(false);
    });
  });
  describe('isUrl', () => {
    it('isUrl test', () => {
      const href = `www.example.com`;
      expect(isUrl(href)).toBe(true);
    });
    it('isUrl test 2', () => {
      const href = `www.example.com/foo/bar`;
      expect(isUrl(href)).toBe(true);
    });
    it('isUrl test 3', () => {
      const href = `https://www.example.com/foo/bar`;
      expect(isUrl(href)).toBe(true);
    });
    it('isUrl test 4', () => {
      const href = `https://www`;
      expect(isUrl(href)).toBe(true);
    });
    it('isUrl test 5', () => {
      const href = `https://www/foo/bar`;
      expect(isUrl(href)).toBe(true);
    });
    it('isUrl test 6', () => {
      // at the end of the day, this is a strange, but valid, URL
      const href = `www.e`;
      expect(isUrl(href)).toBe(true);
    });
    it('isUrl test 7', () => {
      const href = `file://server/folder/file.txt`;
      expect(isUrl(href)).toBe(true);
    });
    it('isUrl test 8', () => {
      const href = `file://server.dir.internal/folder/file.txt`;
      expect(isUrl(href)).toBe(true);
    });
  });
  describe('getFieldURL', () => {
    it('returns app URL if the field is a string', () => {
      const field = `${settings.apiPath}/foo/bar`;
      expect(getFieldURL(field)).toBe('/foo/bar');
    });
    it('returns app URL if the field is an object with "@id"', () => {
      const field = { '@id': '/foo/bar' };
      expect(getFieldURL(field)).toBe('/foo/bar');
    });
    it('returns app URL if the field is an object with type URL', () => {
      const field = { '@type': 'URL', value: '/foo/bar' };
      expect(getFieldURL(field)).toBe('/foo/bar');
    });
    it('returns app URL if the field is an object with url or href properties', () => {
      const fieldUrl = { url: '/foo/bar' };
      const fieldHref = { href: '/foo/bar' };
      expect(getFieldURL(fieldUrl)).toBe('/foo/bar');
      expect(getFieldURL(fieldHref)).toBe('/foo/bar');
    });
    it('returns array of app URL if the field is an array of strings', () => {
      const field = [
        `${settings.apiPath}/foo/bar/1`,
        `${settings.apiPath}/foo/bar/2`,
      ];
      expect(getFieldURL(field)).toStrictEqual(['/foo/bar/1', '/foo/bar/2']);
    });
    it('returns array of app URL if the field is an array of objects', () => {
      const field = [
        {
          '@type': 'URL',
          value: `${settings.apiPath}/foo/bar/1`,
        },
        {
          '@type': 'URL',
          value: `${settings.apiPath}/foo/bar/2`,
        },
      ];
      expect(getFieldURL(field)).toStrictEqual(['/foo/bar/1', '/foo/bar/2']);
    });
  });
  describe('normalizeUrl', () => {
    it('normalizeUrl test', () => {
      const href = `www.example.com`;
      expect(normalizeUrl(href)).toBe('http://www.example.com');
    });
  });
  describe('removeProtocol', () => {
    it('removeProtocol test https', () => {
      const href = `https://www.example.com`;
      expect(removeProtocol(href)).toBe('www.example.com');
    });
    it('removeProtocol test http', () => {
      const href = `http://www.example.com`;
      expect(removeProtocol(href)).toBe('www.example.com');
    });
  });
  describe('addAppURL', () => {
    it('addAppURL test https', () => {
      const href = `/ca/my-page`;
      expect(addAppURL(href)).toBe('http://localhost:8080/Plone/ca/my-page');
    });
  });
  describe('expandToBackendURL', () => {
    it('expandToBackendURL test with path', () => {
      const href = `/ca/my-page`;
      expect(expandToBackendURL(href)).toBe(
        'http://localhost:8080/Plone/++api++/ca/my-page',
      );
    });
    it('expandToBackendURL test full URL', () => {
      const href = `http://localhost:8080/Plone/ca/my-page`;
      expect(expandToBackendURL(href)).toBe(
        'http://localhost:8080/Plone/++api++/ca/my-page',
      );
    });
    it('expandToBackendURL test full URL - legacyTraverse true', () => {
      settings.apiPath = 'https://plone.org/api';
      settings.legacyTraverse = true;
      const href = `https://plone.org/api/ca/my-page`;
      expect(expandToBackendURL(href)).toBe('https://plone.org/api/ca/my-page');
    });
    it('uses apiSuffix in preference to legacyTraverse', () => {
      settings.apiPath = 'https://plone.org/api';
      settings.legacyTraverse = true;
      settings.apiSuffix = '/custom-api';
      const href = `https://plone.org/api/ca/my-page`;
      expect(expandToBackendURL(href)).toBe(
        'https://plone.org/api/custom-api/ca/my-page',
      );
    });
    it('allows apiSuffix to disable the suffix', () => {
      settings.apiSuffix = '';
      const href = `/ca/my-page`;
      expect(expandToBackendURL(href)).toBe('https://plone.org/api/ca/my-page');
    });
    it('expandToBackendURL test full URL - deployed seamless', () => {
      settings.apiPath = 'https://plone.org';
      const href = `https://plone.org/ca/my-page`;
      expect(expandToBackendURL(href)).toBe(
        'https://plone.org/++api++/ca/my-page',
      );
    });
  });

  describe('flattenScales', () => {
    it('flattenScales image is not set', () => {
      const id = '/halfdome2022-2.jpg';
      const image = undefined;
      expect(flattenScales(id, image)).toBe(undefined);
    });

    it('flattenScales test from the catalog', () => {
      const id = '/halfdome2022-2.jpg';
      const image = {
        'content-type': 'image/jpeg',
        download: '@@images/image-1182-cf763ae23c52340d8a17a7afdb26c8cb.jpeg',
        filename: 'halfdome2022.jpg',
        height: 665,
        scales: {
          great: {
            download:
              '@@images/image-1200-539ab119ebadc7d011798980a4a5e8d4.jpeg',
            height: 665,
            width: 1182,
          },
          huge: {
            download:
              '@@images/image-1600-188968febc677890c1b99d5339f9bef1.jpeg',
            height: 665,
            width: 1182,
          },
        },
        size: 319364,
        width: 1182,
      };
      expect(flattenScales(id, image)).toStrictEqual({
        'content-type': 'image/jpeg',
        download: '@@images/image-1182-cf763ae23c52340d8a17a7afdb26c8cb.jpeg',
        filename: 'halfdome2022.jpg',
        height: 665,
        scales: {
          great: {
            download:
              '@@images/image-1200-539ab119ebadc7d011798980a4a5e8d4.jpeg',
            height: 665,
            width: 1182,
          },
          huge: {
            download:
              '@@images/image-1600-188968febc677890c1b99d5339f9bef1.jpeg',
            height: 665,
            width: 1182,
          },
        },
        size: 319364,
        width: 1182,
      });
    });

    it('[preview_image_link] flattenScales test from the catalog', () => {
      const id = '/halfdome2022-2.jpg';
      const image = {
        base_path: '/broccoli.jpg',
        'content-type': 'image/jpeg',
        download: '@@images/image-1182-cf763ae23c52340d8a17a7afdb26c8cb.jpeg',
        filename: 'halfdome2022.jpg',
        height: 665,
        scales: {
          great: {
            download:
              '@@images/image-1200-539ab119ebadc7d011798980a4a5e8d4.jpeg',
            height: 665,
            width: 1182,
          },
          huge: {
            download:
              '@@images/image-1600-188968febc677890c1b99d5339f9bef1.jpeg',
            height: 665,
            width: 1182,
          },
        },
        size: 319364,
        width: 1182,
      };
      expect(flattenScales(id, image)).toStrictEqual({
        base_path: '/broccoli.jpg',
        'content-type': 'image/jpeg',
        download: '@@images/image-1182-cf763ae23c52340d8a17a7afdb26c8cb.jpeg',
        filename: 'halfdome2022.jpg',
        height: 665,
        scales: {
          great: {
            download:
              '@@images/image-1200-539ab119ebadc7d011798980a4a5e8d4.jpeg',
            height: 665,
            width: 1182,
          },
          huge: {
            download:
              '@@images/image-1600-188968febc677890c1b99d5339f9bef1.jpeg',
            height: 665,
            width: 1182,
          },
        },
        size: 319364,
        width: 1182,
      });
    });

    it('flattenScales test from serialization', () => {
      const id = 'http://localhost:3000/halfdome2022-2.jpg';
      const image = {
        'content-type': 'image/jpeg',
        download:
          'http://localhost:3000/halfdome2022-2.jpg/@@images/image-1182-cf763ae23c52340d8a17a7afdb26c8cb.jpeg',
        filename: 'halfdome2022.jpg',
        height: 665,
        scales: {
          great: {
            download:
              'http://localhost:3000/halfdome2022-2.jpg/@@images/image-1200-539ab119ebadc7d011798980a4a5e8d4.jpeg',
            height: 665,
            width: 1182,
          },
          huge: {
            download:
              'http://localhost:3000/halfdome2022-2.jpg/@@images/image-1600-188968febc677890c1b99d5339f9bef1.jpeg',
            height: 665,
            width: 1182,
          },
        },
        size: 319364,
        width: 1182,
      };
      expect(flattenScales(id, image)).toStrictEqual({
        'content-type': 'image/jpeg',
        download: '@@images/image-1182-cf763ae23c52340d8a17a7afdb26c8cb.jpeg',
        filename: 'halfdome2022.jpg',
        height: 665,
        scales: {
          great: {
            download:
              '@@images/image-1200-539ab119ebadc7d011798980a4a5e8d4.jpeg',
            height: 665,
            width: 1182,
          },
          huge: {
            download:
              '@@images/image-1600-188968febc677890c1b99d5339f9bef1.jpeg',
            height: 665,
            width: 1182,
          },
        },
        size: 319364,
        width: 1182,
      });
    });
  });

  describe('Subpath tests', () => {
    beforeEach(() => {
      settings.subpathPrefix = '/site';
    });
    describe('resolveResourceUrl', () => {
      it('adds subpath prefix to root-relative resource URLs (#8551)', () => {
        expect(resolveResourceUrl('/content/image/@@images/image/large')).toBe(
          '/site/content/image/@@images/image/large',
        );
      });

      it('leaves protocol-relative resource URLs unchanged (#8551)', () => {
        const url = '//cdn.example.org/image.jpg';

        expect(resolveResourceUrl(url)).toBe(url);
      });

      it('adds subpath only at a prefix boundary (#8551)', () => {
        expect(resolveResourceUrl('/site-other/content')).toBe(
          '/site/site-other/content',
        );
      });

      it('preserves relative resource paths (#8551)', () => {
        expect(resolveResourceUrl('./image.jpg')).toBe('./image.jpg');
      });

      it('normalizes absolute API resource URLs (#8551)', () => {
        const savedApiPath = settings.apiPath;
        settings.apiPath = 'https://cms.example.org';

        expect(
          resolveResourceUrl(
            'https://cms.example.org/content/image/@@images/image/large',
          ),
        ).toBe('/site/content/image/@@images/image/large');

        settings.apiPath = savedApiPath;
      });

      it('normalizes absolute public-site resource URLs (#8551)', () => {
        const savedPublicURL = settings.publicURL;
        settings.publicURL = 'https://www.example.org';

        expect(
          resolveResourceUrl(
            'https://www.example.org/content/image/@@images/image/large',
          ),
        ).toBe('/site/content/image/@@images/image/large');

        settings.publicURL = savedPublicURL;
      });

      it('does not duplicate subpath in URLs with query and fragment (#8551)', () => {
        const url = '/site/content/image.jpg?download=1#preview';

        expect(resolveResourceUrl(url)).toBe(url);
      });

      it('preserves standalone fragments (#8551)', () => {
        expect(resolveResourceUrl('#preview')).toBe('#preview');
      });

      it('does not modify resource URLs without a subpath deployment (#8551)', () => {
        settings.subpathPrefix = '';

        expect(resolveResourceUrl('/content/image.jpg')).toBe(
          '/content/image.jpg',
        );
      });

      it('does not prefix configured external routes (#8551)', () => {
        settings.subpathPrefix = '/site';
        const savedExternalRoutes = settings.externalRoutes;
        settings.externalRoutes = ['/external'];

        expect(resolveResourceUrl('/external/image.jpg')).toBe(
          '/external/image.jpg',
        );

        settings.externalRoutes = savedExternalRoutes;
      });

      it('matches exact external routes without the query or fragment (#8551)', () => {
        const savedExternalRoutes = settings.externalRoutes;
        const resource = '/external/image.jpg?download=1#preview';
        settings.externalRoutes = [
          { match: { path: '/external/image.jpg', exact: true } },
        ];

        try {
          expect(resolveResourceUrl(resource)).toBe(resource);
          expect(
            resolveResourceUrl('/external/other.jpg?download=1#preview'),
          ).toBe('/site/external/other.jpg?download=1#preview');
        } finally {
          settings.externalRoutes = savedExternalRoutes;
        }
      });

      it('does not flatten URLs that only share an api domain prefix (#8551)', () => {
        settings.subpathPrefix = '/site';
        const savedApiPath = settings.apiPath;
        settings.apiPath = 'https://cms.example.org';

        expect(
          resolveResourceUrl('https://cms.example.org.cdn/image.jpg'),
        ).toBe('https://cms.example.org.cdn/image.jpg');

        settings.apiPath = savedApiPath;
      });

      it('leaves absolute external resource URLs unchanged (#8551)', () => {
        const url = 'https://cdn.example.org/image.jpg';

        expect(resolveResourceUrl(url)).toBe(url);
      });

      it('does not fail for missing resource URLs (#8551)', () => {
        expect(resolveResourceUrl(undefined)).toBeUndefined();
      });

      it('normalizes absolute internal API resource URLs (#8551)', () => {
        const savedInternalApiPath = settings.internalApiPath;
        settings.internalApiPath = 'http://plone:8080/Plone';

        expect(
          resolveResourceUrl(
            'http://plone:8080/Plone/content/image/@@images/image/large',
          ),
        ).toBe('/site/content/image/@@images/image/large');

        settings.internalApiPath = savedInternalApiPath;
      });

      it('does not duplicate subpath when URL equals the prefix (#8551)', () => {
        expect(resolveResourceUrl('/site')).toBe('/site');
      });

      it('does not duplicate subpath on a prefixed root path (#8551)', () => {
        expect(resolveResourceUrl('/site/')).toBe('/site/');
      });

      it('does not fail for empty resource URLs (#8551)', () => {
        expect(resolveResourceUrl('')).toBe('');
      });

      it('does not duplicate subpath in URL query at the prefix (#8551)', () => {
        const url = '/site?download=1';

        expect(resolveResourceUrl(url)).toBe(url);
      });

      it('does not duplicate subpath in URL fragment at the prefix (#8551)', () => {
        const url = '/site#preview';

        expect(resolveResourceUrl(url)).toBe(url);
      });
    });

    describe('addSubpathPrefix', () => {
      it('adds subpath prefix to internal URLs', () => {
        expect(addSubpathPrefix('/some-page')).toBe('/site/some-page');
        expect(addSubpathPrefix('/news/article')).toBe('/site/news/article');
      });

      it('does not add subpath prefix to URLs that already have it', () => {
        expect(addSubpathPrefix('/site/some-page')).toBe('/site/some-page');
      });

      it('does not add subpath prefix to external URLs', () => {
        expect(addSubpathPrefix('https://example.com/page')).toBe(
          'https://example.com/page',
        );
      });

      it('handles empty subpath prefix', () => {
        settings.subpathPrefix = '';
        expect(addSubpathPrefix('/some-page')).toBe('/some-page');
      });

      it('handles undefined subpath prefix', () => {
        settings.subpathPrefix = undefined;
        expect(addSubpathPrefix('/some-page')).toBe('/some-page');
      });
    });

    describe('stripSubpathPrefix', () => {
      beforeEach(() => {
        settings.subpathPrefix = '/site';
      });
      it('removes subpath prefix from URLs that have it', () => {
        expect(stripSubpathPrefix('/site/some-page')).toBe('/some-page');
        expect(stripSubpathPrefix('/site/news/article')).toBe('/news/article');
      });

      it('leaves URLs unchanged if they do not have the prefix', () => {
        expect(stripSubpathPrefix('/other/some-page')).toBe('/other/some-page');
      });

      it('handles the case where URL is exactly the subpath prefix', () => {
        expect(stripSubpathPrefix('/site')).toBe('');
      });

      it('handles empty subpath prefix', () => {
        settings.subpathPrefix = '';
        expect(stripSubpathPrefix('/some-page')).toBe('/some-page');
      });

      it('handles undefined subpath prefix', () => {
        settings.subpathPrefix = undefined;
        expect(stripSubpathPrefix('/some-page')).toBe('/some-page');
      });
    });
  });
});
