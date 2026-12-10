import http from 'http';
import config from '@plone/volto/registry';
import { loadOnServer } from '@plone/volto/helpers/AsyncConnect';

// server.jsx bootstraps the full configuration on import. The test setup
// already provides one.
vi.mock('@plone/volto/config', () => ({}));
vi.mock('@plone/volto/routes', () => ({ default: [] }));
// The page renders publicURL from the settings, as canonical and og:url do.
vi.mock('@plone/volto/helpers/AsyncConnect', async () => {
  const { default: config } = await import('@plone/volto/registry');
  return {
    ReduxAsyncConnect: () => (
      <link rel="canonical" href={config.settings.publicURL} />
    ),
    loadOnServer: vi.fn(),
  };
});
vi.mock('@loadable/server', () => ({
  ChunkExtractor: class {},
  ChunkExtractorManager: ({ children }) => children,
}));
vi.mock('@plone/volto/helpers/Html/Html', () => ({
  default: ({ markup, apiPath, publicURL }) => (
    <html lang="en" data-api-path={apiPath} data-public-url={publicURL}>
      <body dangerouslySetInnerHTML={{ __html: markup }} />
    </html>
  ),
}));

function get(port, path, headers) {
  return new Promise((resolve, reject) => {
    http
      .get({ host: '127.0.0.1', port, path, headers }, (res) => {
        let body = '';
        res.on('data', (chunk) => (body += chunk));
        res.on('end', () => resolve({ status: res.statusCode, body }));
      })
      .on('error', reject);
  });
}

describe('server-side rendering without RAZZLE_API_PATH', () => {
  let listener;
  let port;
  let settings;

  beforeAll(async () => {
    global.__CLIENT__ = false;
    global.__SERVER__ = true;
    settings = config.settings;
    config.set('settings', {
      ...settings,
      subpathPrefix: '',
      serverConfig: { readCriticalCss: () => '' },
      notSupportedBrowsers: [],
      storeExtenders: [],
    });
    const { default: server } = await import('./server');
    await new Promise((resolve) => {
      listener = server.listen(0, '127.0.0.1', resolve);
    });
    port = listener.address().port;
  });

  afterAll(async () => {
    await new Promise((resolve) => listener.close(resolve));
    config.set('settings', settings);
    global.__CLIENT__ = true;
    global.__SERVER__ = false;
  });

  // Renders a page and, while it waits for its data, sends a health check
  // with the pod IP as host.
  async function renderDuringHealthCheck(headers) {
    let dataRequested;
    let finishLoading;
    const loading = new Promise((resolve) => {
      dataRequested = resolve;
    });
    loadOnServer.mockImplementationOnce(() => {
      dataRequested();
      return new Promise((resolve) => {
        finishLoading = resolve;
      });
    });

    const page = get(port, '/', headers);
    await loading;
    await get(port, '/ok', { Host: '10.9.9.9' });
    finishLoading();
    return page;
  }

  it('keeps the host of its own request while another request comes in', async () => {
    const { status, body } = await renderDuringHealthCheck({
      Host: 'alpha.test',
    });
    expect(status).toBe(200);
    expect(body).toContain('data-api-path="http://alpha.test"');
    expect(body).toContain('data-public-url="http://alpha.test"');
    expect(body).toContain('<link rel="canonical" href="http://alpha.test"/>');
  });

  it('keeps the protocol from X-Forwarded-Proto', async () => {
    const { status, body } = await renderDuringHealthCheck({
      Host: 'alpha.test',
      'X-Forwarded-Proto': 'https',
    });
    expect(status).toBe(200);
    expect(body).toContain('data-api-path="https://alpha.test"');
    expect(body).toContain('data-public-url="https://alpha.test"');
    expect(body).toContain('<link rel="canonical" href="https://alpha.test"/>');
  });
});
