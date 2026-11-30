/**
 * Sitemap helper.
 * @module helpers/Sitemap
 */

import superagent from 'superagent';
import map from 'lodash/map';
import zlib from 'zlib';
import {
  flattenToAppURL,
  getApiSuffix,
  toPublicURL,
} from '@plone/volto/helpers/Url/Url';
import { addHeadersFactory } from '@plone/volto/helpers/Proxy/Proxy';

import config from '@plone/volto/registry';

export const SITEMAP_BATCH_SIZE = 5000;

/**
 * Path of the folder that a sitemap request is for
 * @function getSitemapPath
 * @param {string} path Request path, like `/nl/sitemap1.xml.gz`
 * @return {string} Folder path, like `/nl`, or `''` for the site root
 */
export const getSitemapPath = (path) => path.replace(/\/[^/]*$/, '');

/**
 * Generate sitemap
 * @function generateSitemap
 * @param {Object} _req Request object
 * @param {number} start First item of the batch
 * @param {number} size Size of the batch
 * @param {string} path Folder to list, `''` for the whole site
 * @return {Buffer|Object} Gzipped sitemap, or the error
 */
export const generateSitemap = (_req, start = 0, size = undefined, path = '') =>
  new Promise((resolve) => {
    const { settings } = config;
    const apiSuffix = getApiSuffix();
    const apiPath = settings.internalApiPath ?? settings.apiPath;
    const request = superagent.get(
      `${apiPath}${apiSuffix}${path}/@search?metadata_fields=modified&b_start=${start}&b_size=${
        size !== undefined ? size : 100000000
      }&use_site_search_settings=1`,
    );
    request.set('Accept', 'application/json');
    request.use(addHeadersFactory(_req));
    const authToken = _req.universalCookies.get('auth_token');
    if (authToken) {
      request.set('Authorization', `Bearer ${authToken}`);
    }
    request.end((error, { body } = {}) => {
      if (error) {
        resolve(error);
      } else {
        // On a multilingual site the site root redirects to a language
        // folder: search engines want only URLs that don't redirect.
        const skipRoot = path === '' && settings.isMultilingual;
        const items = map(
          body.items.filter(
            (item) =>
              !(skipRoot && ['', '/'].includes(flattenToAppURL(item['@id']))),
          ),
          (item) =>
            `  <url>\n    <loc>${toPublicURL(item['@id'])}</loc>\n
            <lastmod>${item.modified}</lastmod>\n  </url>`,
        );
        const result = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xsi:schemaLocation="http://www.sitemaps.org/schemas/sitemap/0.9 http://www.sitemaps.org/schemas/sitemap/0.9/sitemap.xsd">\n${items.join(
          '\n',
        )}\n</urlset>`;
        zlib.gzip(Buffer.from(result, 'utf8'), (_err, buffer) => {
          resolve(buffer);
        });
      }
    });
  });

/**
 * Generate sitemap index
 * @function generateSitemapIndex
 * @param {Object} _req Request object
 * @param {boolean} gzip Gzip the result
 * @param {string} path Folder to list, `''` for the whole site
 * @return {string|Buffer|Object} Generated sitemap index, or the error
 */
export const generateSitemapIndex = (_req, gzip = false, path = '') =>
  new Promise((resolve) => {
    const { settings } = config;
    const apiSuffix = getApiSuffix();
    const apiPath = settings.internalApiPath ?? settings.apiPath;
    const request = superagent.get(
      `${apiPath}${apiSuffix}${path}/@search?metadata_fields=modified&b_size=0&use_site_search_settings=1`,
    );
    request.set('Accept', 'application/json');
    const authToken = _req.universalCookies.get('auth_token');
    if (authToken) {
      request.set('Authorization', `Bearer ${authToken}`);
    }
    request.end((error, { body } = {}) => {
      if (error) {
        resolve(error);
      } else {
        const items = Array.from(
          { length: Math.ceil(body.items_total / SITEMAP_BATCH_SIZE) },
          (_, i) =>
            `  <sitemap>
    <loc>${toPublicURL(`${path}/sitemap${i + 1}.xml.gz`)}</loc>
  </sitemap>`,
        );
        const result = `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${items.join('\n')}\n</sitemapindex>`;

        if (gzip) {
          zlib.gzip(Buffer.from(result, 'utf8'), (_err, buffer) => {
            resolve(buffer);
          });
        } else {
          resolve(result);
        }
      }
    });
  });
