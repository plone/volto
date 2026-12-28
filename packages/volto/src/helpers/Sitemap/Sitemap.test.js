import zlib from 'zlib';
import config from '@plone/volto/registry';
import { generateSitemap, generateSitemapIndex } from './Sitemap';

const mocks = vi.hoisted(() => ({ body: {}, duringRequest: null }));

vi.mock('superagent', () => ({
  default: {
    get: () => ({
      set: () => {},
      use: () => {},
      end: (callback) => {
        // Runs between sending the request and its callback, where another
        // request, such as a health check on /ok, can change the settings.
        if (mocks.duringRequest) mocks.duringRequest();
        callback(null, { body: mocks.body });
      },
    }),
  },
}));

const INTERNAL = 'http://backend:8080/Plone';
const PUBLIC = 'https://www.example.org';
const PROBE = 'http://10.9.9.9:3000';

const request = (headers = { host: 'www.example.org' }) => ({
  headers: { 'x-forwarded-proto': 'https', ...headers },
  protocol: 'http',
  universalCookies: { get: () => undefined },
});

const probe = () => {
  config.settings.apiPath = PROBE;
  config.settings.publicURL = PROBE;
};

describe('Sitemap', () => {
  let settings;
  let razzleApiPath;

  beforeEach(() => {
    settings = { ...config.settings };
    razzleApiPath = process.env.RAZZLE_API_PATH;
    delete process.env.RAZZLE_API_PATH;
    Object.assign(config.settings, {
      internalApiPath: INTERNAL,
      apiPath: PUBLIC,
      publicURL: PUBLIC,
    });
    mocks.body = {
      items: [{ '@id': `${PUBLIC}/en/page`, modified: '2026-12-01' }],
      items_total: 12000,
    };
    mocks.duringRequest = null;
  });

  afterEach(() => {
    config.settings = settings;
    if (razzleApiPath === undefined) delete process.env.RAZZLE_API_PATH;
    else process.env.RAZZLE_API_PATH = razzleApiPath;
  });

  const sitemap = async (req) =>
    zlib.gunzipSync(await generateSitemap(req)).toString('utf8');

  it('keeps the host of the request when another request changes the settings', async () => {
    mocks.duringRequest = probe;
    const xml = await sitemap(request());
    expect(xml).toContain(`<loc>${PUBLIC}/en/page</loc>`);
    expect(xml).not.toContain('10.9.9.9');
  });

  it('keeps the host of the request in the sitemap index', async () => {
    mocks.duringRequest = probe;
    const xml = await generateSitemapIndex(request());
    expect(xml).toContain(`<loc>${PUBLIC}/sitemap1.xml.gz</loc>`);
    expect(xml).toContain(`<loc>${PUBLIC}/sitemap3.xml.gz</loc>`);
    expect(xml).not.toContain('10.9.9.9');
  });

  it('uses the host of the request, like server.jsx', async () => {
    mocks.body.items = [
      { '@id': 'https://other.example.org/en/page', modified: '2026-12-01' },
    ];
    const xml = await sitemap(request({ host: 'other.example.org' }));
    expect(xml).toContain('<loc>https://other.example.org/en/page</loc>');
  });

  it('flattens @id values that start with the internal API path', async () => {
    mocks.body.items = [{ '@id': `${INTERNAL}/en/page`, modified: '2026' }];
    const xml = await sitemap(request());
    expect(xml).toContain(`<loc>${PUBLIC}/en/page</loc>`);
  });

  it('uses the settings when RAZZLE_API_PATH is set', async () => {
    process.env.RAZZLE_API_PATH = PUBLIC;
    const xml = await sitemap(request({ host: '10.9.9.9:3000' }));
    expect(xml).toContain(`<loc>${PUBLIC}/en/page</loc>`);
  });
});
