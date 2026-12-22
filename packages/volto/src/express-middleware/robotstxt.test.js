import robotstxtMiddleware from './robotstxt';
import { requestRobots } from '@plone/volto/helpers/Robots/Robots';

vi.mock('@plone/volto/helpers/Robots/Robots', () => ({
  requestRobots: vi.fn(),
}));

const cookies = (authToken) => ({
  get: vi.fn((name) => (name === 'auth_token' ? authToken : undefined)),
});

const fakeResponse = () => {
  const res = {
    headers: {},
    set(name, value) {
      this.headers[name] = value;
      return this;
    },
    type(value) {
      this.headers['Content-Type'] = value;
      return this;
    },
  };
  res.sent = new Promise((resolve) => {
    res.send = (body) => {
      res.body = body;
      resolve();
    };
  });
  return res;
};

const handle = async (req) => {
  const layer = robotstxtMiddleware().stack[0];
  const res = fakeResponse();
  layer.handle(req, res, () => {});
  await res.sent;
  return res;
};

describe('robots.txt middleware', () => {
  const env = process.env.VOLTO_ROBOTSTXT;

  afterEach(() => {
    vi.clearAllMocks();
    if (env === undefined) {
      delete process.env.VOLTO_ROBOTSTXT;
    } else {
      process.env.VOLTO_ROBOTSTXT = env;
    }
  });

  it('lets anyone cache the robots.txt from the site settings for a day', async () => {
    delete process.env.VOLTO_ROBOTSTXT;
    requestRobots.mockResolvedValue({ ok: true, robots: 'User-agent: *' });

    const res = await handle({ universalCookies: cookies() });

    expect(res.body).toBe('User-agent: *');
    expect(res.headers['Cache-Control']).toBe('public, max-age=86400');
  });

  it('keeps a robots.txt built with an auth_token out of shared caches', async () => {
    delete process.env.VOLTO_ROBOTSTXT;
    requestRobots.mockResolvedValue({ ok: true, robots: 'User-agent: *' });

    const res = await handle({ universalCookies: cookies('token') });

    expect(res.headers['Cache-Control']).toBe('private, no-cache');
  });

  it('does not cache an error', async () => {
    delete process.env.VOLTO_ROBOTSTXT;
    requestRobots.mockResolvedValue({ ok: false, robots: 'Server error' });

    const res = await handle({ universalCookies: cookies() });

    expect(res.headers['Cache-Control']).toBeUndefined();
  });

  it('lets anyone cache the robots.txt from VOLTO_ROBOTSTXT for a day', async () => {
    process.env.VOLTO_ROBOTSTXT = 'User-agent: *\nDisallow: /';

    const res = await handle({ universalCookies: cookies('token') });

    expect(res.body).toBe('User-agent: *\nDisallow: /');
    expect(res.headers['Cache-Control']).toBe('public, max-age=86400');
    expect(requestRobots).not.toHaveBeenCalled();
  });
});
