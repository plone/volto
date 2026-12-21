import { sitemap, sitemapIndex, sitemapIndexCompatibility } from './sitemap';
import {
  generateSitemap,
  generateSitemapIndex,
} from '@plone/volto/helpers/Sitemap/Sitemap';

vi.mock('@plone/volto/helpers/Sitemap/Sitemap', () => ({
  generateSitemap: vi.fn(),
  generateSitemapIndex: vi.fn(),
  SITEMAP_BATCH_SIZE: 5000,
}));

const cookies = (authToken) => ({
  get: vi.fn((name) => (name === 'auth_token' ? authToken : undefined)),
});

const call = async (handler, req) => {
  const res = {
    headers: {},
    set(name, value) {
      this.headers[name] = value;
      return this;
    },
    status(code) {
      this.statusCode = code;
      return this;
    },
  };
  await new Promise((resolve) => {
    res.send = (body) => {
      res.body = body;
      resolve();
    };
    handler({ params: {}, ...req }, res, () => {});
  });
  return res;
};

describe('sitemap middleware', () => {
  afterEach(() => {
    vi.clearAllMocks();
  });

  it('lets anyone cache a sitemap for an hour', async () => {
    generateSitemap.mockResolvedValue(Buffer.from('sitemap'));

    const res = await call(sitemap, {
      params: { batch: '1' },
      universalCookies: cookies(),
    });

    expect(res.headers['Cache-Control']).toBe('public, max-age=3600');
  });

  it('keeps a sitemap built with an auth_token out of shared caches', async () => {
    generateSitemap.mockResolvedValue(Buffer.from('sitemap'));

    const res = await call(sitemap, {
      params: { batch: '1' },
      universalCookies: cookies('token'),
    });

    expect(res.headers['Cache-Control']).toBe('private, no-cache');
  });

  it('does not cache a sitemap error', async () => {
    generateSitemap.mockResolvedValue({ code: 'ECONNREFUSED' });

    const res = await call(sitemap, {
      params: { batch: '1' },
      universalCookies: cookies(),
    });

    expect(res.statusCode).toBe(500);
    expect(res.headers['Cache-Control']).toBeUndefined();
  });

  it('does not cache an invalid sitemap name', async () => {
    const res = await call(sitemap, {
      params: { batch: 'x' },
      universalCookies: cookies(),
    });

    expect(res.statusCode).toBe(404);
    expect(res.headers['Cache-Control']).toBeUndefined();
  });

  it('lets anyone cache the sitemap index for an hour', async () => {
    generateSitemapIndex.mockResolvedValue('<sitemapindex/>');

    const res = await call(sitemapIndex, { universalCookies: cookies() });

    expect(res.headers['Cache-Control']).toBe('public, max-age=3600');
  });

  it('does not cache a sitemap index error', async () => {
    generateSitemapIndex.mockResolvedValue(new Error('network error'));

    const res = await call(sitemapIndex, { universalCookies: cookies() });

    expect(res.headers['Cache-Control']).toBeUndefined();
  });

  it('caches the gzipped sitemap index like the other sitemaps', async () => {
    generateSitemapIndex.mockResolvedValue(Buffer.from('sitemapindex'));

    const anonymous = await call(sitemapIndexCompatibility, {
      universalCookies: cookies(),
    });
    const authenticated = await call(sitemapIndexCompatibility, {
      universalCookies: cookies('token'),
    });

    expect(anonymous.headers['Cache-Control']).toBe('public, max-age=3600');
    expect(authenticated.headers['Cache-Control']).toBe('private, no-cache');
  });

  it('does not cache a gzipped sitemap index error', async () => {
    generateSitemapIndex.mockResolvedValue({ message: 'Unauthorized' });

    const res = await call(sitemapIndexCompatibility, {
      universalCookies: cookies(),
    });

    expect(res.headers['Cache-Control']).toBeUndefined();
  });
});
