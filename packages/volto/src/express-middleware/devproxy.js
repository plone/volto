// Internal proxy to bypass CORS while developing.

import express from 'express';
import config from '@plone/volto/registry';
import {
  createProxyMiddleware,
  fixRequestBody,
  responseInterceptor,
} from 'http-proxy-middleware';

let _env = null;

// the config is not available at the middleware creation time, so it needs to
// read/cache the global configuration on first request.
function getEnv() {
  if (_env) {
    return _env;
  }

  // Use the WHATWG URL API instead of the deprecated `url.parse()` (DEP0169).
  const apiPathURL = new URL(config.settings.apiPath);
  const proxyURL = new URL(config.settings.devProxyToApiPath);
  const serverURL = `${proxyURL.protocol}//${proxyURL.host}`;
  const instancePath = proxyURL.pathname;

  _env = {
    apiPathURL,
    serverURL,
    instancePath,
  };

  return _env;
}

export default function devProxyMiddleware() {
  const middleware = express.Router();
  const devProxy = createProxyMiddleware({
    pathFilter: (pathname) =>
      Boolean(
        config.settings.devProxyToApiPath &&
          pathname?.startsWith(`${config.settings.subpathPrefix}/++api++`),
      ),
    selfHandleResponse: true,
    on: {
      proxyRes: responseInterceptor(async (responseBuffer) => responseBuffer),
      proxyReq: fixRequestBody,
    },
    router: () => {
      const { serverURL } = getEnv();
      return serverURL;
    },
    pathRewrite: (path) => {
      const { apiPathURL, instancePath } = getEnv();
      const vhSubpath = config.settings.subpathPrefix
        ? config.settings.subpathPrefix
            .split('/')
            .filter(Boolean)
            .map((part) => '/_vh_' + part)
            .join('')
        : '';
      const port =
        apiPathURL.port || (apiPathURL.protocol === 'https:' ? 443 : 80);
      const target =
        config.settings.proxyRewriteTarget ||
        `/VirtualHostBase/${apiPathURL.protocol.slice(0, -1)}/${
          apiPathURL.hostname
        }:${port}${instancePath}/++api++/VirtualHostRoot${vhSubpath}`;

      return `${target}${path.replace(`${config.settings.subpathPrefix}/++api++`, '')}`;
    },
    changeOrigin: true,
    logger: process.env.DEBUG_HPM ? console : undefined,
    ...(process.env.RAZZLE_DEV_PROXY_INSECURE && {
      secure: false,
    }),
  });

  middleware.all('*', devProxy);
  middleware.id = 'devProxy';

  return middleware;
}
