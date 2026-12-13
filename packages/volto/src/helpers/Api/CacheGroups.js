/**
 * The cache groups of a page that is rendered on the server.
 * @module helpers/Api/CacheGroups
 */

export const MAX_GROUPS = 32;
// The API expires this group after every change. A page or an API response
// has it instead of its own groups when there are too many.
export const ANY_CHANGE = '"any"';

/**
 * Collects the `Cache-Groups` (RFC 9875) of all API responses that a page is
 * made from. With these on the page, a caching proxy can expire the page when
 * something on it changes, just like the API responses.
 * @class CacheGroups
 */
class CacheGroups {
  groups = new Set();
  maxAge = Infinity;

  /**
   * Add an API response.
   * @method add
   * @param {Object} response Superagent response, undefined if there is none
   * @returns {undefined}
   */
  add(response) {
    const headers = response?.headers ?? {};
    const groups = headers['cache-groups'];
    const maxAge = headers['cache-control']?.match(/\bs-maxage=(\d+)/)?.[1];

    groups?.split(',').forEach((group) => this.groups.add(group.trim()));
    // Without groups the proxy does not hear about a change in this response,
    // and without s-maxage it should not be stored.
    this.maxAge = Math.min(this.maxAge, groups && maxAge ? Number(maxAge) : 0);
  }

  /**
   * The response headers for the page. Without `Cache-Control` the proxy
   * decides how long it keeps the page.
   * @method getHeaders
   * @returns {Object} Headers, empty if the API does not send cache groups
   */
  getHeaders() {
    if (this.groups.size === 0) return {};

    const groups =
      this.groups.size > MAX_GROUPS ? [ANY_CHANGE] : [...this.groups];
    const headers = { 'Cache-Groups': groups.join(', ') };
    if (this.maxAge > 0) {
      // Browsers don't hear about a change, so they always have to ask.
      headers['Cache-Control'] =
        `public, max-age=0, s-maxage=${this.maxAge}, must-revalidate`;
    }
    return headers;
  }
}

export default CacheGroups;
