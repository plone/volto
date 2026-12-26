import imagesMiddleware from '@plone/volto/express-middleware/images';
import blocksSchemaMiddleware from '@plone/volto/express-middleware/blocks-schema';
import filesMiddleware from '@plone/volto/express-middleware/files';
import portraitsMiddleware from '@plone/volto/express-middleware/portraits';
import robotstxtMiddleware from '@plone/volto/express-middleware/robotstxt';
import sitemapMiddleware from '@plone/volto/express-middleware/sitemap';
import staticsMiddleware from '@plone/volto/express-middleware/static';
import devProxyMiddleware from '@plone/volto/express-middleware/devproxy';
import markdownMiddleware from '@plone/volto/express-middleware/markdown';

const settings = {
  expressMiddleware: [
    devProxyMiddleware(),
    blocksSchemaMiddleware(),
    filesMiddleware(),
    imagesMiddleware(),
    portraitsMiddleware(),
    robotstxtMiddleware(),
    sitemapMiddleware(),
    staticsMiddleware(),
    markdownMiddleware(),
  ],
  criticalCssPath: 'public/critical.css',
  readCriticalCss: null, // so it will be defaultReadCriticalCss
  staticFiles: [
    {
      id: 'root_static',
      match: /^\/static\/.*/,
      headers: {
        // stable resources never change. 31536000 seconds == 365 days
        'Cache-Control': 'public, max-age=31536000',
      },
    },
    {
      // The icons and the web app manifest only change with a deploy.
      id: 'icons',
      match:
        /^\/(favicon\.ico|favicon-\d+x\d+\.png|icon\.svg|apple-touch-icon[^/]*\.png|android-chrome-[^/]*\.png|site\.webmanifest)$/,
      headers: {
        // 86400 seconds == 1 day
        'Cache-Control': 'public, max-age=86400',
      },
    },
    {
      id: 'all',
      match: /.*/,
      headers: {
        'Cache-Control': 'public, max-age=60',
      },
    },
  ],
};

export default settings;
