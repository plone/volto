---
myst:
  html_meta:
    "description": "Upgrade the Volto version of a project or add-on generated with Cookieplone."
    "property=og:description": "Upgrade the Volto version of a project or add-on generated with Cookieplone."
    "property=og:title": "Upgrade Volto in your project"
    "keywords": "Volto, Plone, frontend, upgrade, update, version, mrs-developer, pnpm-plugin-volto, Cookieplone"
---

(upgrade-volto-label)=

# Upgrade Volto in your project

This page explains how to upgrade the Volto version of a project or add-on generated with {term}`Cookieplone`.

Before you upgrade, read the {doc}`../upgrade-guide/index` for every version between your current one and the new one.
It lists the changes that need action in your project.


## Where your project sets the Volto version

{file}`frontend/mrs.developer.json`
:   The `tag` of the `core` entry is the Volto version.
    `mrs-developer` checks out the Volto repository at that tag into {file}`frontend/core`, and your project depends on `@plone/volto` with `workspace:*`.

    ```json
    {
      "core": {
        "output": "./",
        "package": "@plone/volto",
        "url": "git@github.com:plone/volto.git",
        "https": "https://github.com/plone/volto.git",
        "tag": "19.9.0",
        "filterBlobs": true
      }
    }
    ```

    This is the only place where the version is written down.
    In projects with a backend, `repoplone` reads it from there to set `VOLTO_VERSION`, which the {file}`Makefile` and the CI workflows use to choose the `plone/frontend-builder` and `plone/frontend-prod-config` Docker images.

{file}`frontend/pnpm-workspace.yaml` and {file}`frontend/pnpm-lock.yaml`
:   Starting with Volto 19.9.0, the version of `@plone/pnpm-plugin-volto` matches the version of Volto.
    When you upgrade Volto, upgrade the plugin to the same version, so your project gets the `pnpm` settings of that Volto release.
    See {ref}`conceptual-guides-pnpm-plugin-volto-label`.


## Upgrade with `make update-volto`

```{versionadded} Volto 19.9.0
```

Projects and add-ons generated with Cookieplone for Volto 19.9.0 or later have a `make update-volto` command in {file}`frontend/Makefile`.
From the {file}`frontend` folder, run:

```shell
make update-volto VERSION=19.9.0
```

Without `VERSION`, it uses the latest Volto release published on npm.
It does the following:

1.  Sets the `tag` of the `core` entry in {file}`mrs.developer.json` to the new version.
2.  Updates `@plone/pnpm-plugin-volto` to the same version with `pnpm add --config`, which updates {file}`pnpm-workspace.yaml` and {file}`pnpm-lock.yaml`.
3.  Runs `make install`, which checks out Volto at the new version into {file}`core`, installs the dependencies, and builds the Volto packages that your project needs.

To add the command to an older project, see {ref}`pnpm-plugin-volto-label` in the upgrade guide.


## Upgrade by hand

From the {file}`frontend` folder:

1.  Set the `tag` of the `core` entry in {file}`mrs.developer.json` to the new version.
2.  If your project uses `@plone/pnpm-plugin-volto`, update it to the same version:

    ```shell
    pnpm add --config "@plone/pnpm-plugin-volto@^19.9.0"
    ```

3.  Install:

    ```shell
    make install
    ```

In a project with a backend, you can also run `uvx repoplone deps upgrade frontend 19.9.0` from the root of the project.
It sets the version in {file}`mrs.developer.json`, and runs `make frontend-install`.
It doesn't update the plugin, so update it as described in the second step.


## Check the rest of your project

The upgrade guide tells you when a Volto release needs other changes in your project.
The ones that come up most often are:

-   **`pnpm` version.**
    If Volto moves to a new version of `pnpm`, update `packageManager` in {file}`frontend/package.json`, the `corepack prepare` line in {file}`frontend/Dockerfile`, and any `pnpm` version in your CI workflows.
-   **Node.js version.**
    If Volto drops support for your Node.js version, update it in your CI workflows, for example the `node-version` default in {file}`.github/workflows/config.yml`, and on your machine.
-   **The scaffold.**
    If the Cookieplone templates changed, for example the {file}`Dockerfile` or the CI workflows, see {doc}`update-project-scaffold`.


## Finish the upgrade

1.  Run your tests, and start your project to check it.
2.  Commit {file}`mrs.developer.json`, {file}`pnpm-workspace.yaml`, {file}`pnpm-lock.yaml`, and any other file that changed.
3.  If your project keeps a change log with `towncrier`, add a news entry for the upgrade.
