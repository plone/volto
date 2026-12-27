/* eslint-disable */
// The pnpm catalog of Volto, for the projects that run Volto from its published
// packages. pnpm installs config dependencies before it loads the hooks, so a
// project's `.pnpmfile.cjs` can load this file:
//
//   module.exports = require('./node_modules/.pnpm-config/@plone/pnpm-plugin-volto/catalog.cjs');
//
// The project then uses `catalog:` for the packages that it shares with Volto.
// A version in the project's own `catalog` wins over this one.
//
// It also overrides the `@plone/*` packages of the catalog with their catalog
// version, for every dependency of the project, so it gets one copy of each:
// an add-on published with exact versions of them, or a package locked at an
// older version that still matches its range, gets the one of the catalog.
// An override applies to the major version of the catalog only, so a package
// that depends on another major keeps it. An `overrides` entry of the project
// for one of these packages, of any form, wins over the one added here.
//
// Unlike `pnpmfile.cjs`, pnpm doesn't load this file by itself: the projects
// that develop Volto from a checkout don't need it.
const catalog = require('./catalog.json');

// The package that an `overrides` key applies to, such as `foo` for `foo`,
// `foo@^1`, `bar>foo` or `bar@1>foo@^2`.
function overriddenPackage(key) {
  const target = key.slice(key.lastIndexOf('>') + 1);
  const at = target.indexOf('@', 1);
  return at === -1 ? target : target.slice(0, at);
}

// `^<major>.0.0-0`, the major version of a catalog entry such as `4.0.0-alpha.11`
// or `^4.0.0`, prereleases included, or undefined for another kind of entry.
function majorRange(version) {
  const match = /^[\^~=v]*(\d+)\.\d+\.\d+/.exec(version ?? '');
  return match ? `^${match[1]}.0.0-0` : undefined;
}

module.exports = {
  hooks: {
    updateConfig(config) {
      config.catalogs ??= {};
      config.catalogs.default = { ...catalog, ...config.catalogs.default };

      const overridden = new Set(
        Object.keys(config.overrides ?? {}).map(overriddenPackage),
      );
      const overrides = {};
      for (const name of Object.keys(catalog)) {
        if (!name.startsWith('@plone/') || overridden.has(name)) continue;
        const range = majorRange(config.catalogs.default[name]);
        if (range) overrides[`${name}@${range}`] = 'catalog:';
      }
      config.overrides = { ...overrides, ...config.overrides };
      return config;
    },
  },
};
