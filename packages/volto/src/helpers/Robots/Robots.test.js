import { generateRobots, requestRobots } from './Robots';

const request = {
  set: vi.fn(() => request),
  use: vi.fn(() => request),
  end: vi.fn(),
};

vi.mock('superagent', () => ({
  default: {
    get: vi.fn(() => request),
  },
}));

vi.mock('@plone/volto/helpers/Proxy/Proxy', () => ({
  addHeadersFactory: vi.fn(() => vi.fn()),
}));

describe('generateRobots', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('resolves the original error when superagent does not provide a response', async () => {
    const error = new Error('network error');
    request.end.mockImplementationOnce((callback) => callback(error));

    await expect(
      generateRobots({
        universalCookies: { get: vi.fn(() => null) },
      }),
    ).resolves.toBe(error);
  });

  it('resolves the robots and ok when the site settings are read', async () => {
    request.end.mockImplementationOnce((callback) =>
      callback(null, { body: { 'plone.robots_txt': 'User-agent: *' } }),
    );

    await expect(
      requestRobots({
        universalCookies: { get: vi.fn(() => null) },
      }),
    ).resolves.toEqual({ ok: true, robots: 'User-agent: *' });
  });

  it('resolves the error response text and not ok on an error', async () => {
    request.end.mockImplementationOnce((callback) =>
      callback(new Error('Unauthorized'), { text: '{"type": "Unauthorized"}' }),
    );

    await expect(
      requestRobots({
        universalCookies: { get: vi.fn(() => null) },
      }),
    ).resolves.toEqual({ ok: false, robots: '{"type": "Unauthorized"}' });
  });
});
