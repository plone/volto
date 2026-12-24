/** The path that the site is served from, such as `/foo`, or an empty string. */
export const subpathPrefix = new URL(
  process.env.FRONTEND_URL || 'http://localhost:3000',
).pathname.replace(/\/$/, '');

/**
 * Turns a path in the site into the path that the browser sees.
 * Playwright resolves `/my-page` against the origin of `baseURL`, so it drops
 * the prefix of a site that is served from a subpath.
 */
export function sitePath(path: string) {
  return `${subpathPrefix}${path === '/' && subpathPrefix ? '' : path}`;
}
