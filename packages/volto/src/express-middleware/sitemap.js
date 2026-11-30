import express from 'express';
import {
  generateSitemap,
  generateSitemapIndex,
  getSitemapPath,
  SITEMAP_BATCH_SIZE,
} from '@plone/volto/helpers/Sitemap/Sitemap';

// Some data, such as the internal API address, may be sensitive to be
// published: only the status and the error code are shown.
const sendError = (res, error) => {
  if (error?.status === 404) {
    res.status(404);
    res.send('Not found');
    return;
  }
  // {"errno":-111, "code":"ECONNREFUSED", "host": ...}
  res.status(500);
  res.send(`Sitemap generation error: ${error?.code ?? error?.status ?? '-'}`);
};

export const sitemap = function (req, res, next) {
  let start = 0;
  let size = undefined;
  const { batch: batchStr } = req.params;
  if (batchStr !== undefined) {
    const batch = parseInt(batchStr);
    if (isNaN(batch) || batch === 0 || '' + batch !== batchStr) {
      res.status(404);
      res.send(
        `Invalid sitemap name, use sitemap.xml.gz, or batched sitemapN.xml.gz where N is a positive integer.`,
      );
      return;
    }
    start = SITEMAP_BATCH_SIZE * (batch - 1);
    size = SITEMAP_BATCH_SIZE;
  }
  generateSitemap(req, start, size, getSitemapPath(req.path)).then(
    (sitemap) => {
      if (Buffer.isBuffer(sitemap)) {
        res.set('Content-Type', 'application/x-gzip');
        res.set(
          'Content-Disposition',
          `attachment; filename="sitemap${batchStr || ''}.xml.gz"`,
        );
        res.send(sitemap);
      } else {
        sendError(res, sitemap);
      }
    },
  );
};

export const sitemapIndex = function (req, res, next) {
  generateSitemapIndex(req, false, getSitemapPath(req.path)).then(
    (sitemapIndex) => {
      if (typeof sitemapIndex === 'string') {
        // Inline, not as a download: search engines reject an attachment.
        res.set('Content-Type', 'application/xml');
        res.send(sitemapIndex);
      } else {
        sendError(res, sitemapIndex);
      }
    },
  );
};

export const sitemapIndexCompatibility = function (req, res, next) {
  generateSitemapIndex(req, true, getSitemapPath(req.path)).then(
    (sitemapIndex) => {
      if (Buffer.isBuffer(sitemapIndex)) {
        res.set('Content-Type', 'application/x-gzip');
        res.set('Content-Disposition', 'attachment; filename="sitemap.xml.gz"');
        res.send(sitemapIndex);
      } else {
        sendError(res, sitemapIndex);
      }
    },
  );
};

export default function sitemapMiddleware() {
  const middleware = express.Router();

  // Each route also works in a folder, such as a language folder
  // (`/nl/sitemap.xml`): the sitemap then lists that folder.

  // For backwards compatibility, and allow a graceful transition for
  // sites that are already set up on the Google Search Console, we continue delivering
  // the new batched sitemap under the old sitemap.xml.gz name.
  middleware.all('**/sitemap.xml.gz', sitemapIndexCompatibility);
  middleware.all('**/sitemap:batch.xml.gz', sitemap);
  // For new setups, `sitemap-index.xml` should be added to the
  // Google Search Console.
  middleware.all('**/sitemap-index.xml', sitemapIndex);
  // The URL that crawlers and SEO tools try when robots.txt has no sitemap.
  middleware.all('**/sitemap.xml', sitemapIndex);
  middleware.id = 'sitemap.xml.gz';
  return middleware;
}
