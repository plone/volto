---
myst:
  html_meta:
    "description": "How a Volto project runs as a light app on the released Volto packages, how to work on Volto core from it, and how this compares to Plone Aurora."
    "property=og:description": "How a Volto project runs as a light app on the released Volto packages, how to work on Volto core from it, and how this compares to Plone Aurora."
    "property=og:title": "Light app"
    "keywords": "Volto, Plone, frontend, light app, core, pnpm, Plone Aurora"
---

(conceptual-guides-light-app-label)=

# Light app

```{warning}
This is a draft for a proof of concept.
Nothing described here is released, and the names, files, and commands can still change.
```

A light app is a Volto project that installs `@plone/volto` from npm, instead of building inside a checkout of the Volto repository.
To move an existing project to it, see {ref}`upgrade-20-light-app-label` in the upgrade guide.

## The app

The {file}`frontend` folder of your project is the app, and a {program}`pnpm` workspace with your add-ons in {file}`packages`.
It has a few files that only re-export what Volto provides.

| File | Content |
| --- | --- |
| {file}`razzle.config.js` | `module.exports = require('@plone/volto/razzle.config');` |
| {file}`babel.config.js` | `module.exports = require('@plone/volto/babel');` |
| {file}`src/client.js` | Imports `@plone/volto/client` |
| {file}`src/index.js` | Starts the server of `@plone/volto/start-server` |
| {file}`src/theme.js` | Imports `@plone/volto/theme` |
| {file}`src/routes.js` | Re-exports `@plone/volto/routes` |
| {file}`src/reducers/index.js` | Re-exports `@plone/volto/reducers` |
| {file}`public` | The static files of the site |
| {file}`volto.config.js` | Your add-ons and theme |

You don't customize Volto in these files.
Your code stays in your add-ons, as before.

## One version of Volto

The version of `@plone/pnpm-plugin-volto` in {file}`pnpm-workspace.yaml` is the version of Volto of your project.
It's a [config dependency](https://pnpm.io/config-dependencies), so {program}`pnpm` installs it before everything else.
It provides the following.

-   The {program}`pnpm` settings that every Volto project needs, as described in {ref}`conceptual-guides-pnpm-plugin-volto-label`.
-   A [catalog](https://pnpm.io/catalogs) with the versions that go with that release, such as those of `@plone/volto`, the other `@plone/*` packages, React, and the test and lint tools.
    Your app and add-ons use them with `catalog:`.
-   Overrides for the `@plone/*` packages, so that your project gets one copy of each, even when an add-on asks for another version.

The {file}`.pnpmfile.cjs` file of the app loads the catalog.
An entry in the `catalog` or `overrides` of your {file}`pnpm-workspace.yaml` wins over the one of the plugin.

(conceptual-guides-light-app-core-label)=

## Work on Volto core

To fix or try something in Volto from your project, check it out in the {file}`core` folder.

```shell
make core
```

It clones the `volto20` branch of the Volto repository and installs again.
To use another branch or a fork, set `CORE_BRANCH` and `CORE_REPOSITORY`.

```shell
make core CORE_BRANCH=my-fix CORE_REPOSITORY=git@github.com:me/volto.git
```

While {file}`core` exists, {file}`.pnpmfile.cjs` changes how {program}`pnpm` installs the app.

-   The workspace includes the packages in {file}`core/packages`, and they replace the released ones everywhere.
-   The versions of {file}`core/catalog.json` replace those of the released catalog.
-   {program}`pnpm` doesn't read or write {file}`pnpm-lock.yaml`, so you can't commit the versions of the checkout by mistake.

`make start` then runs the source in {file}`core`, and reloads when you change it.
{file}`core` is a full Git clone, so you create your branch, commit, and open the pull request from it.

A frozen install, as in CI and in the Docker image, refuses the checkout.
To go back to the released packages, remove it.
This deletes the folder, so push your work first.

```shell
make remove-core
```

## Compared to Plone Aurora

The setup follows [the one of Plone Aurora](https://github.com/plone/aurora/issues/452).

| | Plone Aurora | Volto light app |
| --- | --- | --- |
| Framework packages | From npm | From npm |
| The single version | `@plone/aurora` in `configDependencies` | `@plone/pnpm-plugin-volto` in `configDependencies` |
| Catalog | Loaded by {file}`.pnpmfile.cjs` | Loaded by {file}`.pnpmfile.cjs` |
| Core checkout | Optional, {command}`make core` | Optional, {command}`make core` |
| Build tool | React Router and Vite | Razzle and webpack |
| App that core development runs | {file}`apps/aurora` | {file}`apps/volto` |
| App files | {file}`app`, {file}`react-router.config.ts`, {file}`vite.config.ts` | {file}`src`, {file}`razzle.config.js`, {file}`babel.config.js` |
| Build the core packages after checkout | {command}`make build-core` | Not needed |
| Deploy to SaaS and edge platforms | A goal | Not a goal |

In the Volto repository, {file}`apps/volto`, the private package `@plone/volto-dev`, is the reference app.
It has only the files of a project's app, and `make start` runs it.
Unlike in Plone Aurora, the unit tests, Storybook, and translations stay in {file}`packages/volto`, next to the code.
