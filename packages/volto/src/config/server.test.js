import settings from './server';

vi.mock('@plone/volto/express-middleware/static', () => ({
  default: vi.fn(),
}));

// The headers of the first staticFiles rule that matches the path, like the
// static middleware does.
const headersFor = (path) =>
  settings.staticFiles.find((rule) => path.match(rule.match))?.headers;

describe('staticFiles', () => {
  it.each([
    '/favicon.ico',
    '/favicon-16x16.png',
    '/favicon-32x32.png',
    '/icon.svg',
    '/apple-touch-icon.png',
    '/apple-touch-icon-precomposed.png',
    '/android-chrome-192x192.png',
    '/android-chrome-512x512.png',
    '/site.webmanifest',
  ])('caches %s for a day', (path) => {
    expect(headersFor(path)['Cache-Control']).toBe('public, max-age=86400');
  });

  it.each(['/static/js/client.1234abcd.js', '/static/favicon.ico'])(
    'caches the hashed file %s for a year',
    (path) => {
      expect(headersFor(path)['Cache-Control']).toBe(
        'public, max-age=31536000',
      );
    },
  );

  it.each(['/critical.css', '/images/favicon.ico', '/favicon.ico.bak'])(
    'caches other files such as %s for a minute',
    (path) => {
      expect(headersFor(path)['Cache-Control']).toBe('public, max-age=60');
    },
  );
});
