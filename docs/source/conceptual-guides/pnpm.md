---
myst:
  html_meta:
    "description": "How Volto projects and add-ons use pnpm 12 and the shared settings of @plone/pnpm-plugin-volto."
    "property=og:description": "How Volto projects and add-ons use pnpm 12 and the shared settings of @plone/pnpm-plugin-volto."
    "property=og:title": "pnpm in Volto projects"
    "keywords": "Volto, Plone, frontend, pnpm, package manager, config dependency, pnpm-plugin-volto, security"
---

(conceptual-guides-pnpm-label)=

# `pnpm` in Volto projects

Volto projects and add-ons use {term}`pnpm` to install and manage their JavaScript dependencies.
Starting with Volto 19.9.0, they use `pnpm` 12, and get the `pnpm` settings that every Volto project needs from `@plone/pnpm-plugin-volto`.
This guide explains how `pnpm` works in a Volto project, what changed from `pnpm` 10, and how the plugin works.

To move an existing project to this setup, see {ref}`pnpm-plugin-volto-label` in the upgrade guide.


## How a Volto project uses `pnpm`

The {file}`frontend` folder of a project generated with {term}`Cookieplone` is a `pnpm` workspace.
`mrs-developer` checks out the Volto core repository into {file}`frontend/core`, at the version set in {file}`frontend/mrs.developer.json`.
The workspace includes the Volto packages from {file}`core/packages`, and your own add-ons from {file}`packages`.
Your project depends on `@plone/volto` with `workspace:*`, so it always uses the checked-out version.

These files control `pnpm`:

{file}`package.json`
:   Your project's dependencies and scripts.
    Its `packageManager` field sets the `pnpm` version, for example `pnpm@12.30.1`.
    With {term}`corepack` enabled, `pnpm` switches to that version by itself in your project.

{file}`pnpm-workspace.yaml`
:   The workspace packages, and all `pnpm` settings, such as `overrides`, `allowBuilds`, `publicHoistPattern`, and `configDependencies`.

{file}`pnpm-lock.yaml`
:   The exact version and integrity hash of every installed package, including config dependencies.
    Commit it, so that every install and every build uses the same versions.

{file}`.npmrc`
:   Only authentication and registry settings, if you need them.


## Security defaults

`pnpm` 12 protects your project from compromised packages by default.

-   **Build scripts need your approval.**
    A package can run scripts when it's installed, which is a common way to attack a project.
    `pnpm` runs the build scripts only of the packages listed with `true` in `allowBuilds`, and fails the install if a package with build scripts isn't listed.
    Run `pnpm approve-builds` to choose, or add the package to `allowBuilds` yourself, with `true` or `false`.
-   **New versions wait a day.**
    `pnpm` doesn't install a version published less than a day ago (`minimumReleaseAge`).
    Compromised releases are often found and removed soon after they're published.
    To get a fix on the day it's released, list the package in `minimumReleaseAgeExclude`, and remove it once the release is older than a day.
-   **No Git or tarball dependencies deep in the tree.**
    `pnpm` blocks dependencies of your dependencies that come from Git repositories or tarball URLs (`blockExoticSubdeps`).
    Your own direct dependencies and workspace packages, such as the Volto core checked out by `mrs-developer`, aren't affected.
-   **Updates deep in the dependency tree.**
    `pnpm audit --fix=update` updates a vulnerable package wherever it sits in your dependency tree, without adding an override for each one.


## Differences from `pnpm` 10

Volto 19 projects generated before Volto 19.9.0 use `pnpm` 10.
Most of the differences come from `pnpm` 11, which changed where `pnpm` reads its settings.

| | `pnpm` 10 | `pnpm` 12 |
| --- | --- | --- |
| Where settings go | The `pnpm` field of {file}`package.json`, {file}`.npmrc`, or {file}`pnpm-workspace.yaml` | Only {file}`pnpm-workspace.yaml`; {file}`.npmrc` keeps only authentication and registry settings |
| Build scripts | `onlyBuiltDependencies`, `ignoredBuiltDependencies`, and `neverBuiltDependencies`; unlisted packages are skipped with a warning | `allowBuilds`, a map from package name to `true` or `false`; unlisted packages fail the install |
| Environment variables | `npm_config_*` | `pnpm_config_*` |
| Config dependencies in {file}`pnpm-workspace.yaml` | Exact version and integrity hash; run `pnpm add --config` again to update | A version range; the integrity hash is in {file}`pnpm-lock.yaml`, and `pnpm update` updates it |
| Recently published versions | Installed | Not installed for one day (`minimumReleaseAge`) |
| Git and tarball dependencies of your dependencies | Installed | Blocked (`blockExoticSubdeps`) |
| `pnpm audit --fix` | Adds overrides | `--fix=update` updates the vulnerable packages in the lockfile |
| `--frozen-lockfile false` | Accepted | Use `--no-frozen-lockfile` |
| Unknown settings in {file}`pnpm-workspace.yaml` | Ignored | The install fails, if your project pins a `pnpm` version |

For all the changes, see the release notes of [`pnpm` 11.0.0](https://github.com/pnpm/pnpm/releases/tag/v11.0.0) and [`pnpm` 12.0.0](https://github.com/pnpm/pnpm/releases/tag/v12.0.0).


(conceptual-guides-pnpm-plugin-volto-label)=

## `@plone/pnpm-plugin-volto`

`@plone/pnpm-plugin-volto` holds the `pnpm` settings that every Volto project and add-on needs.
Volto maintains them in one place for all projects, instead of each project keeping its own copy up to date by hand.
When a dependency needs a fix, for example a security override, Volto adds it to the plugin, and your project gets it by updating the plugin, with no changes to its own files.


### What it sets

`overrides`
:   Versions that Volto forces for some dependencies, wherever they appear in the dependency tree.
    There are none at the moment.

`allowBuilds`
:   The packages that Volto needs, which may run build scripts, such as `esbuild` or `cypress`, and the ones that may not.

`publicHoistPattern`
:   Packages hoisted to the root {file}`node_modules`, so that tools such as ESLint, Prettier, and Stylelint find their plugins.

See the plugin's {file}`settings.json` for the full list.


### How it works

The plugin is a `pnpm` [config dependency](https://pnpm.io/config-dependencies).
`pnpm` installs config dependencies before anything else, because they change how it installs the rest, and your code doesn't import them.
Your project lists it in {file}`pnpm-workspace.yaml`:

```yaml
configDependencies:
  '@plone/pnpm-plugin-volto': ^19.9.0

minimumReleaseAgeExclude:
  - '@plone/pnpm-plugin-volto'
```

This is an intentional trade-off: it allows security fixes to the plugin to be installed without delay, but also bypasses the minimumReleaseAge protection for all new versions of the plugin. If a release is compromised, it may be installed and execute immediately. Remove this entry if you prefer to retain the one-day delay for the plugin's releases.

Because its name matches `@*/pnpm-plugin-*`, `pnpm` loads the plugin's {file}`pnpmfile.cjs` automatically.
It has an `updateConfig` hook, which adds the shared settings to your project's settings before `pnpm` resolves the dependencies.

Your project's own settings always take precedence over the plugin's.

-   For `overrides` and `allowBuilds`, a value you set for a package replaces the plugin's value for that package.
    For example, set `cypress: false` in `allowBuilds` to skip the Cypress binary download.
-   For `publicHoistPattern`, your patterns are added to the plugin's.


### Versions

The version of the plugin matches the version of Volto, and it's released together with each Volto release, starting with Volto 19.9.0.
Version 19.9.0 of the plugin has the settings of Volto 19.9.0.
Use a range for the Volto major version your project runs, such as `^19.9.0`.

{file}`pnpm-lock.yaml` pins the version that your project installs, so your builds don't change by themselves.
To get a new version within your range, run `pnpm update @plone/pnpm-plugin-volto` from the {file}`frontend` folder, and commit the updated {file}`pnpm-lock.yaml`.
When you upgrade Volto, upgrade the plugin to the same version, as described in {doc}`../development/upgrade-volto`.
When you upgrade to a new major version of Volto, update the range too, for example to `^20.0.0` for Volto 20.
