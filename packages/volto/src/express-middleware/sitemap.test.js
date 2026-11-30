import sitemapMiddleware from './sitemap';
import {
  generateSitemap,
  generateSitemapIndex,
} from '@plone/volto/helpers/Sitemap/Sitemap';

vi.mock('@plone/volto/helpers/Sitemap/Sitemap', async (importOriginal) => ({
  ...(await importOriginal()),
  generateSitemap: vi.fn(),
  generateSitemapIndex: vi.fn(),
}));

const request = (path) =>
  new Promise((resolve) => {
    const res = {
      headers: {},
      statusCode: 200,
      set(name, value) {
        this.headers[name] = value;
      },
      status(code) {
        this.statusCode = code;
        return this;
      },
      send(body) {
        this.body = body;
        resolve(this);
      },
    };
    sitemapMiddleware()({ method: 'GET', url: path, path }, res, () =>
      resolve({ statusCode: 'next' }),
    );
  });

describe('sitemap middleware', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    generateSitemapIndex.mockImplementation((req, gzip) =>
      Promise.resolve(gzip ? Buffer.from('gz') : '<sitemapindex/>'),
    );
    generateSitemap.mockResolvedValue(Buffer.from('gz'));
  });

  it.each(['/sitemap.xml', '/sitemap-index.xml'])(
    'serves %s as inline XML',
    async (path) => {
      const res = await request(path);
      expect(res.statusCode).toBe(200);
      expect(res.body).toBe('<sitemapindex/>');
      expect(res.headers['Content-Type']).toBe('application/xml');
      expect(res.headers['Content-Disposition']).toBeUndefined();
      expect(generateSitemapIndex).toHaveBeenCalledWith(
        expect.anything(),
        false,
        '',
      );
    },
  );

  it('serves the sitemap of a language folder', async () => {
    await request('/nl/sitemap.xml.gz');
    expect(generateSitemapIndex).toHaveBeenCalledWith(
      expect.anything(),
      true,
      '/nl',
    );
    await request('/nl/sitemap2.xml.gz');
    expect(generateSitemap).toHaveBeenCalledWith(
      expect.anything(),
      5000,
      5000,
      '/nl',
    );
  });

  it('answers 404 for a folder that does not exist', async () => {
    generateSitemapIndex.mockResolvedValue({ status: 404 });
    const res = await request('/missing/sitemap.xml');
    expect(res.statusCode).toBe(404);
  });

  it('does not show the internal error', async () => {
    generateSitemap.mockResolvedValue({
      code: 'ECONNREFUSED',
      host: 'backend',
    });
    const res = await request('/sitemap1.xml.gz');
    expect(res.statusCode).toBe(500);
    expect(res.body).toBe('Sitemap generation error: ECONNREFUSED');
  });

  it('leaves other URLs alone', async () => {
    const res = await request('/sitemap');
    expect(res.statusCode).toBe('next');
  });
});
