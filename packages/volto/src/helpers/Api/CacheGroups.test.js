import range from 'lodash/range';
import CacheGroups from './CacheGroups';

const response = (groups, cacheControl) => ({
  headers: {
    ...(groups && { 'cache-groups': groups }),
    ...(cacheControl && { 'cache-control': cacheControl }),
  },
});

const headersFor = (...responses) => {
  const cacheGroups = new CacheGroups();
  responses.forEach((item) => cacheGroups.add(item));
  return cacheGroups.getHeaders();
};

describe('CacheGroups', () => {
  it('has the groups of all responses, and the shortest time', () => {
    expect(
      headersFor(
        response('"a", "b"', 'max-age=0, s-maxage=600, must-revalidate'),
        response('"b", "c"', 'max-age=0, s-maxage=60, must-revalidate'),
      ),
    ).toEqual({
      'Cache-Groups': '"a", "b", "c"',
      'Cache-Control': 'public, max-age=0, s-maxage=60, must-revalidate',
    });
  });

  it('has no headers when the API sends no groups', () => {
    expect(headersFor(response(undefined, 's-maxage=60'))).toEqual({});
    expect(headersFor()).toEqual({});
  });

  it.each([
    ['without groups', response(undefined, 's-maxage=60')],
    ['that is not for a proxy', response('"b"', 'private, max-age=0')],
    ['without headers', {}],
    ['that failed', undefined],
  ])('leaves the time to the proxy after a response %s', (name, other) => {
    const headers = headersFor(response('"a"', 's-maxage=60'), other);

    expect(headers['Cache-Groups']).toContain('"a"');
    expect(headers).not.toHaveProperty('Cache-Control');
  });

  it('has at most 32 groups, or the one for any change', () => {
    const groupsFor = (...groups) =>
      headersFor(...groups.map((group) => response(group, 's-maxage=60')))[
        'Cache-Groups'
      ];

    const names = (start, end) =>
      range(start, end)
        .map((number) => `"${number}"`)
        .join(', ');

    expect(groupsFor(names(0, 20), names(10, 32))).toEqual(names(0, 32));
    expect(groupsFor(names(0, 20), names(10, 33))).toEqual('"any"');
  });
});
