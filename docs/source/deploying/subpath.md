---
myst:
  html_meta:
    "description": "Serve Volto on a subpath"
    "property=og:description": "Serve Volto on a subpath"
    "property=og:title": "Serve Volto on a subpath"
    "keywords": "Volto, Plone, path, prefix, virtual hosting"
---

# Serve Volto on a subpath

A Volto site can be served on a subpath, for example, `https://mysite.com/subpath`.
This is useful when you want to leave the root path available for another website that's not the same version or theme of the Volto site served on the subpath.
By using a subpath for your Volto site, you could serve another CMS, a Plone Classic UI site, or even a static site from the root of the hostname.
Routing is typically handled upstream of Volto in a router server, such as Traefik.

When this is enabled, both content and static assets are served on the subpath.
To use a subpath, run Volto with the `RAZZLE_SUBPATH_PREFIX` environment variable set to the subpath.

```shell
RAZZLE_SUBPATH_PREFIX=/subpath make start
```

If you build bundles to run in production mode, you must set the environment variable at both build and run times as shown.

```shell
RAZZLE_SUBPATH_PREFIX=/subpath make build && pnpm prod:start
```

In the above example, you would access the site at `http://localhost:3000/subpath` in your browser.

## Resolve resource URLs in addons

Use `resolveResourceUrl` for URLs that the browser requests directly, such as image sources, CSS masks, or download links.
Import it directly from the URL helper module.
Do not use it for links handled by the router, which already adds its base path.

```js
import { resolveResourceUrl } from '@plone/volto/helpers/Url/Url';

// With RAZZLE_SUBPATH_PREFIX=/subpath:
resolveResourceUrl('/content/image.jpg?download=1#preview');
// '/subpath/content/image.jpg?download=1#preview'
```

The helper converts URLs under the configured API or public site base to application paths and preserves query strings and fragments.
It adds the subpath to root-relative application paths only when configured and not already present.
External URLs (including `//cdn.example.org/image.jpg`) and page-relative references such as `./image.jpg` or `#preview` are left alone.
Paths that match `settings.externalRoutes` do not receive the subpath; the match ignores query strings and fragments.
