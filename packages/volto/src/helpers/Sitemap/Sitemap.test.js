import superagent from 'superagent';
import zlib from 'zlib';
import config from '@plone/volto/registry';
import {
  generateSitemap,
  generateSitemapIndex,
  getSitemapPath,
} from './Sitemap';

const response = { body: {}, error: null };

vi.mock('superagent', () => ({
  default: {
    get: vi.fn(() => ({
      set: vi.fn(),
      use: vi.fn(),
      end: vi.fn((callback) =>
        callback(response.error, { body: response.body }),
      ),
    })),
  },
}));

const req = { universalCookies: { get: vi.fn() }, headers: {} };

describe('Sitemap helper', () => {
  const originalSettings = { ...config.settings };

  beforeEach(() => {
    vi.clearAllMocks();
    response.error = null;
    Object.assign(config.settings, originalSettings, {
      apiPath: 'http://localhost:8080/Plone',
      internalApiPath: undefined,
      publicURL: 'https://www.example.org',
      isMultilingual: false,
      legacyTraverse: false,
      apiSuffix: undefined,
    });
  });

  afterAll(() => {
    Object.assign(config.settings, originalSettings);
  });

  it('gets the folder of a sitemap request', () => {
    expect(getSitemapPath('/sitemap.xml.gz')).toBe('');
    expect(getSitemapPath('/nl/sitemap1.xml.gz')).toBe('/nl');
    expect(getSitemapPath('/nl/news/sitemap.xml')).toBe('/nl/news');
  });

  it('searches in the folder and links to the batches there', async () => {
    response.body = { items_total: 5001 };
    const index = await generateSitemapIndex(req, false, '/nl');
    expect(superagent.get.mock.calls[0][0]).toMatch(
      /^http:\/\/localhost:8080\/Plone\/\+\+api\+\+\/nl\/@search\?/,
    );
    expect(index).toContain(
      '<loc>https://www.example.org/nl/sitemap1.xml.gz</loc>',
    );
    expect(index).toContain(
      '<loc>https://www.example.org/nl/sitemap2.xml.gz</loc>',
    );
  });

  it('lists the site root on a site that is not multilingual', async () => {
    response.body = {
      items: [
        { '@id': 'http://localhost:8080/Plone', modified: '2026-11-30' },
        { '@id': 'http://localhost:8080/Plone/page', modified: '2026-11-30' },
      ],
    };
    const xml = zlib.gunzipSync(await generateSitemap(req)).toString();
    expect(xml).toContain('<loc>https://www.example.org</loc>');
    expect(xml).toContain('<loc>https://www.example.org/page</loc>');
  });

  it('leaves out the site root on a multilingual site', async () => {
    config.settings.isMultilingual = true;
    response.body = {
      items: [
        { '@id': 'http://localhost:8080/Plone', modified: '2026-11-30' },
        { '@id': 'http://localhost:8080/Plone/nl', modified: '2026-11-30' },
      ],
    };
    const xml = zlib.gunzipSync(await generateSitemap(req)).toString();
    expect(xml).not.toContain('<loc>https://www.example.org</loc>');
    expect(xml).toContain('<loc>https://www.example.org/nl</loc>');
  });

  it('keeps a language folder in its own sitemap', async () => {
    config.settings.isMultilingual = true;
    response.body = {
      items: [
        { '@id': 'http://localhost:8080/Plone/nl', modified: '2026-11-30' },
      ],
    };
    const xml = zlib
      .gunzipSync(await generateSitemap(req, 0, undefined, '/nl'))
      .toString();
    expect(xml).toContain('<loc>https://www.example.org/nl</loc>');
  });

  it('returns the error of the search', async () => {
    response.error = { status: 404 };
    expect(await generateSitemapIndex(req, false, '/missing')).toEqual({
      status: 404,
    });
  });
});
