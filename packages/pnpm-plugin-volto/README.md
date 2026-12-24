# `@plone/pnpm-plugin-volto`

A [pnpm config dependency](https://pnpm.io/config-dependencies) that applies the pnpm settings shared by every Volto project and add-on.

pnpm reads settings such as `overrides` and `allowBuilds` only from the root of a workspace.
Before this package, every project had to copy them by hand, for example when Volto added a security override.
With this package, a project lists it once, and gets updated settings by bumping its version.

## Usage

Volto projects and add-ons use it starting with Volto 19.9.0, together with pnpm 12.
Projects that Cookieplone generates for Volto 19.9.0 or later already have it.
To add it to an existing project, see the [Volto upgrade guide](https://6.docs.plone.org/volto/upgrade-guide/index.html#pnpm-plugin-volto-label).

From the folder with your `pnpm-workspace.yaml`, run:

```shell
pnpm add --config @plone/pnpm-plugin-volto
```

This adds the package to `configDependencies` in your `pnpm-workspace.yaml`, and stores its integrity hash in the lockfile.
Also add it to `minimumReleaseAgeExclude`, so you can get a new version, such as one with a security fix, on the day it's released.

```yaml
configDependencies:
  '@plone/pnpm-plugin-volto': ^19.9.0

minimumReleaseAgeExclude:
  - '@plone/pnpm-plugin-volto'
```

This is an intentional trade-off: it allows security fixes to the plugin to be installed without delay, but also bypasses the minimumReleaseAge protection for all new versions of the plugin. If a release is compromised, it may be installed and execute immediately. Remove this entry if you prefer to retain the one-day delay for the plugin's releases.

pnpm loads the package's `pnpmfile.cjs` automatically, because its name matches `@*/pnpm-plugin-*`.
Its `updateConfig` hook adds the shared settings to your project's settings before pnpm resolves the dependencies.

After adding it, remove the settings that the plugin now provides from your `pnpm-workspace.yaml`, unless you want to keep a different value.

For how it works in a Volto project, see [`pnpm` in Volto projects](https://6.docs.plone.org/volto/conceptual-guides/pnpm.html).

### pnpm 10

The plugin also works with pnpm 10.29.3 or later, but Volto projects don't use it that way.
Earlier versions of pnpm 10 ignore the plugin's `allowBuilds`.
Remove the `pnpm` field from `package.json` before adding the plugin.
While that field exists, `pnpm add --config` stores the plugin inside the `pnpm` field, which pnpm 11 and later no longer read.
While `package.json` has an `onlyBuiltDependencies` list, pnpm 10 ignores the plugin's `allowBuilds`.
pnpm 10 still applies the plugin's `overrides`.
With the `pnpm` field removed, pnpm 10 pins config dependencies to an exact version and integrity hash in `pnpm-workspace.yaml`, so run `pnpm add --config` again to update it.

## What it sets

The settings live in [`settings.json`](./settings.json):

- `overrides`: version overrides that Volto needs, including security fixes for transitive dependencies. They also set the versions of `@plone/components`, `@plone/quanta`, `@plone/registry`, and `@plone/types` to the ones that Volto uses, so your project and its add-ons share a single copy of each, whatever version they declare.
- `allowBuilds`: packages whose install scripts must run (`true`) or must not run (`false`).
- `publicHoistPattern`: packages hoisted to the root `node_modules`, so that tools such as Oxlint, Prettier and Stylelint find their plugins.

Your project's own settings always win.
To change or remove a shared value, set it in your `pnpm-workspace.yaml`.
For `publicHoistPattern`, your patterns are added to the shared ones.

## Versioning

The version of this package matches the version of Volto.
It's released together with each Volto release, starting with Volto 19.9.0, even when the shared settings don't change.
Its version tells you which Volto release the settings come from: version 19.9.0 has the settings of Volto 19.9.0.

Use a range for the Volto major version your project runs, starting at the Volto version it uses, such as `^19.9.0` for Volto 19.9.0.

The lockfile pins the version that a project installs, so builds always use the same version.
To get a new version within your range, run `pnpm update @plone/pnpm-plugin-volto`, and commit the updated lockfile.
When you upgrade your project to a new major version of Volto, update the range too, for example to `^20.0.0` for Volto 20.
