---
myst:
  html_meta:
    "description": "This upgrade guide lists all breaking changes in Volto and explains the steps that are necessary to upgrade to the latest version."
    "property=og:description": "This upgrade guide lists all breaking changes in Volto and explains the steps that are necessary to upgrade to the latest version."
    "property=og:title": "Upgrade Guide"
    "keywords": "Volto, Plone, frontend, React, Upgrade, Guide"
---

(volto-upgrade-guide)=

# Upgrade Guide

This upgrade guide lists all breaking changes in Volto and explains the steps that are necessary to upgrade to the latest version.
Volto uses Semantic Versioning.
For more information see {doc}`../contributing/version-policy`.

````{note}
[Cookieplone](https://github.com/plone/cookieplone) is the official project generator for Plone.
We keep Cookieplone up to date and in sync with the current Volto release.

To make it easier for you to maintain your projects, you should keep all your code inside your project add-ons.
If you do so, when you want to upgrade your project, you can generate a new project using Cookieplone with the same name as your old one, and copy over your add-ons to the new project.
It is usually better and quicker to move your items into new locations and copy your dependencies than dealing with following the upgrade steps, regardless of whether you have modified the boilerplate.

```{seealso}
-   {doc}`../development/update-project-scaffold`
-   {doc}`../development/upgrade-volto`
-   {ref}`upgrade-18-cookieplone-label`
```
````

(volto-upgrade-guide-20.x.x)=

## Upgrading to Volto 20.x.x

(shared-packages-label)=

### `@plone/components`, `@plone/registry`, and `@plone/types` come from npm
```{versionadded} Volto 20.0.0
```

Volto shares these packages with [Plone Aurora](https://github.com/plone/aurora), and each had its own copy of them.
They are now developed and released in the Plone Aurora repository, and Volto installs them from npm.
Volto 20 uses `@plone/components` 5, `@plone/registry` 4, and `@plone/types` 3.
It also adds `@plone/quanta`, the components of the Quanta design system, only for the editing interface.

The packages are no longer in the {file}`core/packages` folder of your project.

#### Update your project

`@plone/pnpm-plugin-volto` sets the versions of these packages in your project and all its add-ons, including the ones that declare them as `workspace:*` or `workspace:^`.
Update the plugin to the version of Volto 20 that you use, as described in {ref}`pnpm-plugin-volto-label`.

You can then clean up your project:

-   In the {file}`package.json` files of your project and your add-ons, replace `workspace:*` with `catalog:` for these packages.
-   In the {file}`Makefile` of your project, remove the targets {file}`core/packages/registry/dist` and {file}`core/packages/components/dist`, and the `build-deps` target that uses them.
-   In the {file}`package.json` of your project, remove the `build:deps` script.
-   Update the paths that point to {file}`core/packages/components`, {file}`core/packages/registry`, or {file}`core/packages/types`, for example in ESLint, Vitest, or TypeScript configuration files, to use the installed packages.

#### Replace the components that `@plone/components` 5 removed

`@plone/components` 5 only has `Breadcrumbs`, `Button`, `Checkbox`, `Container`, `Link`, `Menu`, `Pagination`, `RadioGroup`, `Spinner`, `Table`, and `Toast`, with their related components.
If your add-on uses another one, such as `Modal`, `TextField`, `Select`, or `Tooltip`, use the component of the same name from `react-aria-components`, and style it yourself.

`@plone/quanta` also has most of them, but use it only for the editing interface, and never for the public site.
Its components are unstyled in Volto, unless your add-on ships its own compiled CSS.
See {ref}`quanta-only-in-cmsui-label`.

The icons moved to `@plone/icons`.

```diff
-import { CloseIcon } from '@plone/components/Icons';
+import { CloseIcon } from '@plone/icons';
```

The CSS files of the removed components, such as `@plone/components/src/styles/basic/TextField.css`, don't exist anymore.
{file}`@plone/components/dist/basic.css` no longer has the CSS custom properties of the Quanta colors, such as `--quanta-sapphire`.
In the editing interface, Volto now loads the colors from `@plone/quanta`, so you can still use them there, but `--quanta-lemmon` is now `--quanta-lemon`.

```{seealso}
The [`@plone/components` upgrade guide](https://plone-aurora.readthedocs.io/upgrade-guide/plone-components.html) lists all the changes.
```

#### Check the types of your add-ons

`Content` in `@plone/types` 3 is a union of the content types of Plone, so TypeScript knows the fields of each one.
If your add-on compares the `@type` of an item with your own content type, declare it.

```ts
declare module '@plone/types' {
  export interface ContentTypeMap {
    Video: ContentBase & { '@type': 'Video'; duration: string };
  }
}
```

To extend the type of any content item, use `ContentBase` instead of `Content`.

### Control panels shared with Plone Aurora
```{versionadded} Volto 20.0.0-alpha.0
```

These control panels now show the same screens as [Plone Aurora](https://github.com/plone/aurora), from the `@plone/controlpanels` package:

-   content types
-   content rules, and the rules of each folder
-   users and groups
-   Undo

If your project or add-ons don't customize or extend these control panels, you don't need to do anything.

The previous URLs redirect to the new ones.

| Before | After |
| --- | --- |
| `/controlpanel/dexterity-types` | `/controlpanel/content-types` |
| `/controlpanel/rules` | `/controlpanel/content-rules` |
| `/controlpanel/users` | `/controlpanel/users-groups/users` |
| `/controlpanel/groups` | `/controlpanel/users-groups/groups` |
| `/controlpanel/usergroupmembership` | `/controlpanel/users-groups/memberships` |

The schema and layout editors of the content types keep their URLs, and so do the Undo control panel and the rules of a folder, such as `/news/rules`.

The site setup has one item for users and groups instead of three.
If you set icons in `config.settings.controlPanelsIcons`, use the key `users-groups` instead of `users` and `groups`, and `content-rules` instead of `rules`.

#### Update your customizations

The Undo control panel is now {file}`components/manage/Controlpanels/UndoControlpanel.tsx`, which replaces {file}`UndoControlpanel.jsx`.
The rules of a folder are now {file}`components/manage/Rules/Rules.tsx`, which replaces {file}`Rules.jsx`.
If you shadow one of the previous files, Volto still uses your customization, because it matches files with the `.jsx` and `.tsx` extensions.
Your site then keeps the previous screen.
Remove the customization to get the new one, or update it from the new file.

Customizations of the following files in {file}`components/manage/Controlpanels` don't have an effect anymore.
Remove them, or shadow the new file.

| Before | After |
| --- | --- |
| {file}`ContentTypes.jsx`, {file}`ContentType.jsx` | {file}`ContentTypesControlpanel/ContentTypesControlpanel.tsx` |
| The files in {file}`Rules` | {file}`ContentRulesControlpanel/ContentRulesControlpanel.tsx` |
| The files in {file}`Users` and {file}`Groups` | {file}`UsersGroupsControlpanel/UsersGroupsControlpanel.tsx` |

`@plone/volto/components` doesn't export these components anymore.
If your add-on uses one of them, copy it from Volto 19 to your add-on.

-   `RulesControlpanel`, `AddRuleControlpanel`, `EditRuleControlpanel`, and `ConfigureRuleControlpanel`
-   `UsersControlpanel`, `RenderUsers`, `GroupsControlpanel`, `RenderGroups`, and `UserGroupMembershipControlPanel`

The new components don't use the Redux store.
The actions and reducers for transactions, rules, users, and groups are still available for your own code.

The markup of the screens is also different.
Update your styles and acceptance tests if they use the previous one, such as `.controlpanel-undo`, `#undo-button`, or `.users-control-panel`.

### Volto requires Node.js 24 or 26
```{versionadded} Volto 20.0.0-alpha.0
```

Volto 20 no longer runs on Node.js 22.
Volto already stopped testing it in Volto 19.7.0, see {ref}`nodejs-22-removed-label`.
The `engines` field of `@plone/volto` now allows only Node.js 24 and 26.

If you still use Node.js 22, upgrade your machine, your CI workflows, and your Docker images to Node.js 24 or 26.

### Upgraded dependencies
```{versionadded} Volto 20.0.0-alpha.0
```

Volto upgraded most of its dependencies.
If your add-ons import any of the following packages, or customize a Volto component that uses them, adapt your code.

`jwt-decode` 4
:   The default export is gone.
    Replace `import jwtDecode from 'jwt-decode'` with `import { jwtDecode } from 'jwt-decode'`.

`filesize` 11
:   The default export is gone, and it uses base 10 units by default.
    Replace `import filesize from 'filesize'` with `import { filesize } from 'filesize'`, and pass `{ base: 2, standard: 'jedec' }` to keep the previous output.

`prepend-http` 4
:   It adds `https://` by default.
    Pass `{ https: false }` to keep the previous behavior.

`git-url-parse` and `decorate-component-with-props`
:   Volto didn't use them, and doesn't depend on them anymore.
    Add them to your add-on's dependencies if you use them.

### `react-intl` 7
```{versionadded} Volto 20.0.0-alpha.0
```

Volto uses `react-intl` 7, instead of version 3.
Components that use `injectIntl`, `useIntl`, `defineMessages`, and `FormattedMessage` keep working, and the translation files and the `i18n` command don't change.
Check your add-ons for the following cases.

-   `FormattedHTMLMessage` and `formatHTMLMessage` are gone.
    Use `FormattedMessage` with a function for each tag instead.
-   The function for a tag gets the content as a single array, instead of several arguments.

    ```diff
    -values={{ strong: (...chunks) => <strong>{chunks}</strong> }}
    +values={{ strong: (chunks) => <strong>{chunks}</strong> }}
    ```

-   If a message has literal HTML tags that you don't want to replace, pass `ignoreTag`.
    Otherwise `react-intl` logs an error, and a message with an unclosed tag isn't translated.

    ```jsx
    <FormattedMessage id="Paste the <iframe> code" defaultMessage="Paste the <iframe> code" ignoreTag />
    ```

    ```js
    intl.formatMessage(messages.placeholder, undefined, { ignoreTag: true });
    ```

If your add-on declares `react-intl` in its {file}`package.json`, set the version to `7.1.14`, the same one as Volto, so that your project installs only one copy.

### `react-select` 5, `react-toastify` 11, and `react-dropzone` 20
```{versionadded} Volto 20.0.0-alpha.0
```

Volto uses new major versions of these packages.
If your add-on declares any of them in its {file}`package.json`, set the same versions as Volto.

`react-select` 5
:   The text input has the role `combobox` instead of `textbox`, and the generated class names that start with `css-` changed.
    Update the tests and snapshots that depend on them.
    The class names that start with `react-select` didn't change, except that `react-select__input` is now on the `<input>` element itself.
    The input now covers the placeholder and the value, so Cypress and Playwright can't click on their text.
    Click on `.react-select__control` instead, and type in `.react-select__input`.
    See the [`react-select` upgrade guide](https://react-select.com/upgrade).

`react-toastify` 11
:   `toast.success()` and the other functions keep working.
    -   Replace `toast.POSITION.BOTTOM_CENTER` with `"bottom-center"`, and the same for the other positions.
    -   Remove `transition: null` from the options of a toast, to use the transition of Volto.
    -   `toast.update()` has no effect on a toast that is closing.
        If a toast has a link to a page that updates the same toast, stop the propagation of the click on the link, so that the click doesn't close the toast.
    -   `react-toastify` adds its styles by itself.
        Don't import {file}`ReactToastify.css` in your theme, because Less can't compile it.
    -   The element `.Toastify__toast-body` no longer exists.
        Volto's `Toast` component renders `.toast-content` instead.
    -   To change the width of the toasts, set the CSS variable `--toastify-toast-width` in `.Toastify__toast-container`, instead of its width and margins.

`react-dropzone` 20
:   The `accept` prop must be an object.
    Volto's file widget and `ContentsUploadModal` still take a string or a list of strings.
    If your add-on uses `Dropzone` directly, change the prop, or convert it with `getDropzoneAccept` from `@plone/volto/helpers/Dropzone/Dropzone`.

    ```diff
    -<Dropzone accept="image/*">
    +<Dropzone accept={{ 'image/*': [] }}>
    ```

    `getRootProps()` sets the role `presentation` instead of `button`.
    Use `getRootProps({ role: 'button' })` to keep the previous one.

### Drag and drop with React Aria instead of `react-beautiful-dnd`
```{versionadded} Volto 20.0.0-alpha.0
```

`react-beautiful-dnd` is archived and doesn't support React 19.
Volto now uses [React Aria](https://react-aria.adobe.com/dnd) to reorder blocks, and the items of the object list, vocabulary terms, and schema widgets.

If your add-on uses the `DragDropList` component, it keeps working, because its props and the ones that it passes to its children are the same.
There are a few differences.

-   `onMoveItem` isn't called when the item keeps its position.
    Its argument has only `draggableId`, `source.index`, and `destination.index`.
-   Put `draginfo.dragHandleProps` in a `<div>` or a `<span>`, because Firefox doesn't drag a `<button>`.
-   With the keyboard, press {kbd}`Enter` or {kbd}`Space` on the handle, {kbd}`Tab` to choose the new place, and {kbd}`Enter` to drop the item there.
    Update your acceptance tests, if they move items with {kbd}`Space` and the arrow keys.

The `data-rbd-*` attributes are gone.
Replace them in your styles and acceptance tests.

| Before | After |
| --- | --- |
| `[data-rbd-droppable-id]` | `[data-drag-list]` |
| `[data-rbd-draggable-context-id]` | `[data-drag-item]` |
| `[data-rbd-draggable-id="ID"]` | `[data-drag-item="ID"]` |

In the schema widget, the value for a fieldset is now its ID instead of its title.

Volto doesn't install `react-beautiful-dnd` anymore, and the loadable library `reactBeautifulDnd` is gone.
If your project shadows {file}`DragDropList.jsx`, {file}`SchemaWidget.jsx`, or {file}`SchemaWidgetFieldset.jsx`, remove the customization, or update it from the new version.
If you use the library in your own code, add `react-beautiful-dnd` to the dependencies of your add-on, and register it in the configuration of your add-on.

```js
import loadable from '@loadable/component';

config.settings.loadables.reactBeautifulDnd = loadable.lib(
  () => import('react-beautiful-dnd'),
);
```

### Storybook 11
```{versionadded} Volto 20.0.0-alpha.0
```

Volto uses Storybook 11.
If your project has its own Storybook configuration, make the following changes.

-   Remove the packages `@storybook/addon-essentials`, `@storybook/addon-actions`, `@storybook/addon-controls`, `@storybook/test`, and `@storybook/theming`.
    They are now part of the `storybook` package.
    Add `@storybook/addon-docs` to the `addons` list instead of `@storybook/addon-essentials`.
-   Import from `storybook/manager-api`, `storybook/theming`, `storybook/actions`, and `storybook/test`, instead of the `@storybook/*` packages with the same names.
-   In {file}`.storybook/main.js`, replace `resultConfig.module.rules[13].exclude`, because the position of the rule changed.
    Find the rule by its loader instead, as follows.

    ```js
    const babelRule = resultConfig.module.rules.find((rule) =>
      [].concat(rule.use ?? []).some((use) => use.loader?.includes('babel-loader')),
    );
    babelRule.exclude = (input) =>
    ```

-   Remove the assignment to `resultConfig.module.rules[13].include`.
    The rule has no `include` anymore, so it already covers your add-ons.
-   Resolve the addons in {file}`.storybook/main.js` from Volto, as follows.
    Storybook now looks for them from the {file}`.storybook` folder of your project, where they aren't installed, and skips the ones that it doesn't find without an error.

    ```js
    const resolveFromVolto = (name) =>
      path.dirname(
        require.resolve(`${name}/package.json`, { paths: [projectRootPath] }),
      );

    module.exports = {
      addons: [
        resolveFromVolto('@storybook/addon-links'),
        resolveFromVolto('@storybook/addon-docs'),
        resolveFromVolto('@storybook/addon-webpack5-compiler-babel'),
      ],
    };
    ```

### Prettier 3.10
```{versionadded} Volto 20.0.0-alpha.0
```

Volto uses Prettier 3.10, which formats some code differently than version 3.2.
Run `make format` in your project's {file}`frontend` folder, and commit the result.

(upgrade-guide-oxlint-label)=

### Oxlint replaces ESLint
```{versionadded} Volto 20.0.0-alpha.0
```

Volto uses [Oxlint](https://oxc.rs/docs/guide/usage/linter) instead of ESLint to lint JavaScript and TypeScript.
It checks nearly the same rules, in less than a second.
Prettier and Stylelint don't change.

Volto no longer includes {file}`.eslintrc`, which the ESLint configuration of your project extends, nor ESLint and its plugins.
To move your project to Oxlint, make the following changes in its {file}`frontend` folder.

1.  Create the file {file}`.oxlintrc.json`.

    ```json
    {
      "$schema": "./node_modules/oxlint/configuration_schema.json",
      "extends": ["./core/packages/volto/oxlint.base.json"],
      "categories": { "correctness": "off" },
      "ignorePatterns": ["core/**"]
    }
    ```

    Add your own rules under `rules`.
    You don't need to list the aliases of your add-ons.
2.  Delete {file}`.eslintrc.js` and {file}`.eslintignore`.
3.  In {file}`package.json`, update the scripts.

    ```json
    "lint": "oxlint --deny-warnings packages",
    "lint:fix": "oxlint --deny-warnings --fix packages",
    ```

4.  In Visual Studio Code, replace the ESLint extension with the [Oxc extension](https://marketplace.visualstudio.com/items?itemName=oxc.oxc-vscode).
5.  Replace comments that configure a rule, such as `/* eslint no-console: 0 */`, with `/* eslint-disable no-console */`.
    The `eslint-disable` comments still work.

The differences in the rules are the following.

-   `import/no-unresolved` is gone.
    The build fails on imports that can't be resolved.
-   `react/forbid-elements` replaces the `no-restricted-syntax` rule that forbids the `<img>` tag.
    It now also checks TypeScript files.
    Change it in your `eslint-disable` comments too.
-   Prettier no longer runs as a lint rule.
    Run `make format` or `pnpm prettier` to check the format.

If you prefer to keep ESLint, add `eslint` and the plugins you need to the `devDependencies` of your project, and copy the {file}`.eslintrc` file from Volto 19 to your project.
Add-ons can still extend that configuration with {file}`eslint.extend.js`.

### `webpack-dev-server` 6 and SVGO 4
```{versionadded} Volto 20.0.0-alpha.0
```

This affects you only if you customize the webpack configuration in {file}`razzle.extend.js`.

-   `webpack-dev-server` 6 removes SockJS support and the `bypass` proxy option.
    See its [change log](https://github.com/webpack/webpack-dev-server/blob/main/CHANGELOG.md).
-   SVGO 4 no longer includes `removeViewBox` in `preset-default`.
    Remove its override from your configuration, because the `viewBox` is now kept by default.

(upgrade-guide-vitest-5-label)=

### Vitest has been upgraded to version 5
```{versionchanged} Volto 20.0.0
```

Volto now uses {term}`Vitest` 5 for its unit tests, instead of Vitest 4.
The Vitest packages in Volto's {ref}`centralized pnpm catalog <centralized-pnpm-catalog-label>`, {program}`vitest`, {program}`@vitest/ui`, and {program}`@vitest/coverage-v8`, were updated to Vitest 5.
Vitest is a development dependency, so this change doesn't affect the code of the site that you build and deploy.

If your add-on declares `"vitest": "catalog:"` in its {file}`package.json`, it gets Vitest 5 when you upgrade Volto.
If it declares its own version instead, see {ref}`upgrade-guide-vitest-4-label` for how to take the version from Volto's catalog.

Vitest 5 requires Vite 6.4 or later.
Vite is now a peer dependency of Vitest, so the version that your add-on declares is the one that Vitest uses.
Take it from Volto's catalog, too.

```diff
   "devDependencies": {
+    "vite": "catalog:",
     "vitest": "catalog:"
   }
```

After you upgrade, run your tests, and fix the ones that fail.
The following changes are the most likely to affect the tests of an add-on.

-   Projects in `test.projects` now inherit the root configuration.
    If your {file}`vitest.config.mjs` repeats the same `plugins` or `setupFiles` in the root configuration and in a project, they apply twice.
    Remove them from the project, or set `extends: false` in it.
-   Mocks forget their calls before each test, because `clearMocks` is now `true` by default.
    A test that checks calls made outside of itself, such as in a `beforeAll` hook, must make those calls in the test or in a `beforeEach` hook.
-   `vi.mock()`, `vi.unmock()`, and `vi.hoisted()` throw an error when you call them inside of a function or a `describe` block.
    Move them to the top level of the file.
-   Assertions with `.resolves` and `.rejects` fail the test when you don't `await` them.
-   You can no longer replace `global.document` in the `jsdom` environment.
    Such a test fails with the error `TypeError: Cannot set property document of [object Window] which has only a getter`.
    Use the `document` that the environment provides.
-   Vitest no longer reads the types of custom matchers from Jest.
    If TypeScript reports that a matcher such as `toBeInTheDocument` doesn't exist, use {program}`@testing-library/jest-dom` 8, which is the version in Volto's catalog, and import `@testing-library/jest-dom/vitest` instead of `@testing-library/jest-dom`.

For the other changes, see the [Vitest 5 migration guide](https://github.com/vitest-dev/vitest/blob/v5.1.2/docs/guide/migration/index.md).

(upgrade-20-light-app-label)=

### Run your project on the released Volto packages (draft)

```{warning}
This section is a draft for a proof of concept.
Nothing described here is released yet.
```

A project can now install `@plone/volto` from npm, without checking out Volto in {file}`core`.
We call this a _light app_.
It's optional: you can keep the core checkout.
{doc}`../conceptual-guides/light-app` explains how it works.

Run all the commands in the {file}`frontend` folder of your project.
Commit your work before you start.

```{note}
Volto Light Theme doesn't support Volto 20 yet.
If your project uses it, you can't finish these steps for now.
```

#### Remove the core checkout

1.  Remove the `missdev` command from your {file}`Makefile`, if {file}`mrs.developer.json` only has the `core` entry.
1.  Delete the {file}`core` folder, after you check that it has no work of yours.
1.  In {file}`mrs.developer.json`, delete the `core` entry.
    If you no longer check out any add-on, delete the file and the `mrs-developer` dependency.
1.  Projects that use `repoplone`, which have a {file}`repository.toml` file, keep the `core` entry instead, because `repoplone` reads the version of Volto from it.
    Add `"develop": false` to it, so that `mrs-developer` doesn't check out Volto.

    ```json
    {
      "core": {
        "develop": false,
        "package": "@plone/volto",
        "url": "git@github.com:plone/volto.git",
        "tag": "20.0.0"
      }
    }
    ```

    Keep the other settings of your entry.
    To check out Volto, use `make core`, as described in {ref}`conceptual-guides-light-app-core-label`.

#### Set the version of Volto

In {file}`pnpm-workspace.yaml`, replace the `core/packages/*` entry, and update the plugin.
Keep your other settings, such as your `overrides` and `allowBuilds`.

```yaml
packages:
  - 'packages/*'
  - 'packages/**/packages/*'
  # A Volto checkout, if any: see .pnpmfile.cjs
  - 'core/packages/*'
  - '!core/packages/coresandbox'

configDependencies:
  '@plone/pnpm-plugin-volto': ^20.0.0-alpha.0

minimumReleaseAgeExclude:
  - '@plone/*'

publicHoistPattern:
  - '*playwright*'
```

Replace your {file}`.pnpmfile.cjs`, which reads {file}`core/catalog.json`, with the following one.

```js
const fs = require('fs');
const path = require('path');
const volto = require('./node_modules/.pnpm-config/@plone/pnpm-plugin-volto/catalog.cjs');

const coreDir = path.join(__dirname, 'core');
const corePackagesDir = path.join(coreDir, 'packages');
const hasCore = fs.existsSync(
  path.join(corePackagesDir, 'volto', 'package.json'),
);

const readJSON = (file) => JSON.parse(fs.readFileSync(file, 'utf-8'));

module.exports = {
  hooks: {
    updateConfig(config) {
      if (!hasCore) return volto.hooks.updateConfig(config);
      // Use the packages and versions of the checkout, and keep the lock file
      // with the released ones.
      config.lockfile = false;
      config.catalogs ??= {};
      config.catalogs.default = {
        ...readJSON(path.join(coreDir, 'catalog.json')),
        ...config.catalogs.default,
      };
      config.overrides ??= {};
      for (const dir of fs.readdirSync(corePackagesDir)) {
        const file = path.join(corePackagesDir, dir, 'package.json');
        if (!fs.existsSync(file)) continue;
        const pkg = readJSON(file);
        if (!pkg.private) config.overrides[pkg.name] = 'workspace:*';
      }
      return volto.hooks.updateConfig(config);
    },
  },
};
```

#### Make the {file}`frontend` folder the app

In {file}`package.json`, replace the scripts that run `pnpm --filter @plone/volto`, and take the versions from the catalog.

```json
{
  "scripts": {
    "start": "razzle start",
    "build": "razzle build --noninteractive",
    "start:prod": "NODE_ENV=production node build/server.js",
    "i18n": "pnpm --filter my-volto-addon i18n && i18n",
    "test": "pnpm --filter my-volto-addon exec vitest"
  },
  "dependencies": {
    "@plone/volto": "catalog:",
    "@plone/registry": "catalog:",
    "react": "catalog:",
    "react-dom": "catalog:",
    "my-volto-addon": "workspace:*"
  },
  "devDependencies": {
    "@plone/razzle": "catalog:",
    "@plone/scripts": "catalog:",
    "@testing-library/jest-dom": "catalog:",
    "@testing-library/react": "catalog:",
    "@types/react": "catalog:",
    "@types/react-dom": "catalog:",
    "@vitejs/plugin-react": "catalog:",
    "jsdom": "catalog:",
    "react-test-renderer": "catalog:",
    "vitest": "catalog:"
  }
}
```

The test configuration of `@plone/volto` needs the testing packages in this list.
Also list the other tools that you use, such as `typescript`, `vite`, `oxlint`, `prettier`, `stylelint`, and `storybook`, as `catalog:` in `devDependencies`.

Add the following files.

```js
// razzle.config.js
module.exports = require('@plone/volto/razzle.config');
```

```js
// babel.config.js
module.exports = require('@plone/volto/babel');
```

```js
// src/client.js
import '@plone/volto/client';
```

```js
// src/index.js
import start from '@plone/volto/start-server';

const reloadServer = start();
if (module.hot) {
  reloadServer();
}
```

```js
// src/theme.js
import '@plone/volto/theme';
```

```js
// src/routes.js
export { default } from '@plone/volto/routes';
```

```js
// src/reducers/index.js
export { default } from '@plone/volto/reducers';
```

Keep your {file}`volto.config.js`.
Copy the {file}`public` folder, and if you use Storybook, the {file}`.storybook` folder, from a project that you generate with Cookieplone for Volto 20.
Run Storybook with `storybook dev -p 6006`, and build it with `storybook build`.

#### Update your add-ons

-   In {file}`package.json`, replace `workspace:*` and `workspace:^` with `catalog:` for the packages of Volto, such as `@plone/registry`, `@plone/types`, and `@plone/scripts`.
    Keep `workspace:*` for your own add-ons.
-   In {file}`tsconfig.json`, delete the `paths` entries that point to {file}`core`.
    You can extend `@plone/volto/tsconfig.base.json`.
-   Replace your {file}`vitest.config.mjs` with the following one, which needs no alias to {file}`core`.

    ```js
    import { defineConfig } from 'vitest/config';
    import voltoVitestConfig from '@plone/volto/vitest.config.mjs';

    export default defineConfig(voltoVitestConfig);
    ```

    If yours has settings of its own, keep them, and delete only the alias of `@plone/volto`.
-   In {file}`.oxlintrc.json`, extend `./node_modules/@plone/volto/oxlint.base.json` instead of the file in {file}`core`.
    See {ref}`upgrade-guide-oxlint-label`, if you still use ESLint.

Declare in each add-on the packages that it imports.
Volto still resolves its own dependencies for an add-on that doesn't, when it builds the app, but other tools might not.

#### Update your Makefile, Docker image, and CI

-   Add the targets to check out Volto, described in {ref}`conceptual-guides-light-app-core-label`.

    ```make
    CORE_REPOSITORY ?= https://github.com/plone/volto.git
    CORE_BRANCH ?= volto20

    .PHONY: core
    core: ## Check out Volto in core/, and use it instead of the released packages
    	test -d core || git clone --filter=blob:none --branch $(CORE_BRANCH) $(CORE_REPOSITORY) core
    	pnpm install

    .PHONY: remove-core
    remove-core: ## Delete core/, and use the released packages again
    	rm -rf core
    	pnpm install
    ```

-   Add {file}`core` to {file}`.gitignore` and {file}`.dockerignore`.
    Add `**/node_modules` to {file}`.dockerignore`, too.
-   Replace anything that reads the version of Volto from {file}`mrs.developer.json`.
    Makefiles and CI workflows often do.
-   The `plone/frontend-builder` image contains a core checkout.
    Replace your {file}`Dockerfile` with one that builds from a Node.js image, such as the following one.
    Use the `pnpm` version of the `packageManager` field of your {file}`package.json`.

    ```dockerfile
    # syntax=docker/dockerfile:1
    ARG NODE_VERSION=26
    FROM node:${NODE_VERSION}-slim AS builder

    RUN npm install -g pnpm@<version>
    WORKDIR /app
    RUN chown node:node /app
    USER node
    COPY --chown=node . /app/

    RUN <<EOT
        set -e
        export CI=true
        pnpm install --frozen-lockfile
        pnpm build
        pnpm prune --prod
    EOT

    FROM node:${NODE_VERSION}-slim
    COPY --from=builder --chown=node /app/ /app/
    WORKDIR /app
    USER node
    ENV NODE_ENV=production
    EXPOSE 3000
    CMD ["node", "build/server.js"]
    ```

#### Install and check

```shell
rm -rf node_modules
pnpm install
pnpm build
pnpm start
```

Commit the new {file}`pnpm-lock.yaml`.

To upgrade Volto later, update the plugin, and install again.

```shell
pnpm add --config @plone/pnpm-plugin-volto@^<version>
pnpm install
```

(upgrade-20-cypress-label)=

### Cypress is removed in favor of Playwright
```{versionremoved} Volto 20
```

Volto now uses [Playwright](https://playwright.dev/) for its acceptance tests, and no longer uses, installs, or provides Cypress.
Volto 20 removes the following.

-   The Cypress commands and helpers in `@plone/volto/cypress`.
-   The dependencies `cypress`, `cypress-axe`, `cypress-file-upload`, and `@testing-library/cypress`, and the entry for `cypress` in Volto's catalog.
-   The `cypress` settings in `@plone/pnpm-plugin-volto`.
-   The globals `cy` and `Cypress`, and the settings for Cypress tests, in Volto's Oxlint configuration.
-   The access to the history, Redux store, and settings when `window.Cypress` exists.
-   The attributes `data-slate-value` and `data-slate-selection`, and the events `Test_SelectWord` and `Test_SelectRange`, which the Volto Slate editor only had in Cypress.
-   The make targets `cypress-install` and `guillotina-*`, and the acceptance tests for Guillotina.

We recommend that you migrate the acceptance tests of your project or add-on to Playwright.
See {doc}`../contributing/acceptance-tests`.

If you want to keep your Cypress tests, install and set up Cypress in your project or add-on.

1.  Add `cypress`, and the Cypress plugins that you use, to the `devDependencies` of your project or add-on.
    Use explicit versions instead of `catalog:`.
1.  Allow Cypress to run its install script, and hoist it, in {file}`pnpm-workspace.yaml`.

    ```yaml
    publicHoistPattern:
      - '*cypress*'

    allowBuilds:
      cypress: true
    ```

1.  Copy the files that you import from [`packages/volto/cypress` in Volto 19](https://github.com/plone/volto/tree/19.9.0/packages/volto/cypress) into your project or add-on, and import them from there.
1.  If your tests use `cy.navigate`, `cy.store`, or `cy.settings`, set the flag that exposes the history, store, and settings before the page loads.

    ```js
    Cypress.on('window:before:load', (win) => {
      win.__VOLTO_ACCEPTANCE__ = true;
    });
    ```

1.  Declare the globals `cy` and `Cypress` in your {file}`.oxlintrc.json`.

If you work on Volto itself, `make acceptance-test`, `make ci-acceptance-test`, `make deployment-acceptance-test`, and `make subpath-acceptance-test` now run Playwright.

(volto-upgrade-guide-19.x.x)=

## Upgrading to Volto 19.x.x

(pnpm-plugin-volto-label)=

### Move your project to `pnpm` 12 and `@plone/pnpm-plugin-volto`
```{versionadded} Volto 19.9.0
```

Starting with Volto 19.9.0, Volto projects use `pnpm` 12 and `@plone/pnpm-plugin-volto`.
When you upgrade your project to Volto 19.9.0 or later, you need to update its setup as described in this section.

```{seealso}
{doc}`../conceptual-guides/pnpm` explains how `pnpm` 12 and the plugin work in Volto projects.
```

#### Why this change

This change gives Volto control over the dependencies that go into your project's builds.

-   **One set of good versions for all projects.**
    `@plone/pnpm-plugin-volto` holds the `pnpm` settings that every Volto project needs: the versions that Volto forces for some dependencies (`overrides`), the packages allowed to run build scripts (`allowBuilds`), and the packages that tools such as ESLint need to find (`publicHoistPattern`).
    Volto maintains these settings in one place for all projects, instead of each project keeping its own copy up to date by hand.
-   **Security updates without the hassle.**
    When a dependency deep in the tree has a vulnerability, Volto adds the fix to the plugin.
    You get it by updating the plugin, with no changes to your project's files.
    `pnpm` 12 can also update a vulnerable package wherever it sits in your dependency tree with `pnpm audit --fix=update`, which `pnpm` 10 couldn't do.
-   **Easier upgrades from now on.**
    Once your project uses the plugin, future changes to these settings come with Volto releases, so the next upgrades need less work.

Your project's own settings always take precedence over the plugin's.

#### Before you start

Projects that Cookieplone generates for Volto 19.9.0 or later already have this setup.
Volto 19 projects generated before Volto 19.9.0 use `pnpm` 10, and need the changes below.

The `plone/frontend-builder` and `plone/frontend-prod-config` Docker images for Volto 19.9.0 and later use `pnpm` 12.
The {file}`frontend/Dockerfile` that Cookieplone generates builds from the images of the exact Volto version that your project uses.
If you didn't change how your project builds its Docker image, you don't need to do anything now: your build keeps working until you upgrade Volto, and the steps below update the {file}`Dockerfile` when you do.

```{important}
Only if you changed your Docker build to use an image tag that moves to new releases, such as `19` or `latest`, update your {file}`frontend/Dockerfile` as described in {ref}`pnpm-plugin-volto-docker-label` before your next build.
Otherwise your next build fails, because it gets the `pnpm` 12 images.
```

You have three ways to make the change.

-   **Generate the project again.**
    This is the quickest way if you keep your code in your project's add-ons.
    The new project already has `pnpm` 12, the plugin, and the updated {file}`Dockerfile` and CI.
    See {ref}`pnpm-plugin-volto-regenerate-label`.
-   **Ask your coding agent.**
    If you use an AI coding agent, it can do either of the other two ways for you.
    For example, ask it one of the following.

    ```text
    Regenerate the project scaffold with Cookieplone and the answers saved in .cookieplone.json, keeping the customizations and the current code in it.
    ```

    ```text
    Move this Volto project to pnpm 12 and @plone/pnpm-plugin-volto, following https://6.docs.plone.org/volto/upgrade-guide/index.html#pnpm-plugin-volto-label.
    ```

    Then review its changes, and run the install and the tests yourself.
-   **Follow the steps by hand.**
    See {ref}`pnpm-plugin-volto-steps-label`.

(pnpm-plugin-volto-regenerate-label)=

#### Generate the project again

See also {doc}`../development/update-project-scaffold`.

Cookieplone saves the answers you gave when it generated your project in a {file}`.cookieplone.json` file at the root of the project.
It can read them back to generate the same project with the latest templates, without asking the questions again.

From an empty folder outside your project, run:

```shell
uvx cookieplone --answers-file /path/to/your-project/.cookieplone.json --no-input
```

Cookieplone takes the template and all your answers from the file.
Leave out `--no-input` to go through the questions again, with your answers as the defaults, for example to change one of them.

Then bring your own work into the new project:

1.  Copy your add-ons from {file}`frontend/packages` and {file}`backend/src`, and any other code you added.
2.  Compare the rest of the files with your project, and copy over your own changes, such as extra dependencies, CI steps, or deployment settings.
    Some generated values are new on each run, such as the database password in {file}`docker-compose.yml` and {file}`devops/.env_gha`.
    Keep your project's values for those.
3.  Install, run the tests, and commit.

If your project has no {file}`.cookieplone.json`, because an older version of Cookieplone generated it, run `uvx cookieplone project`, and give the same answers as the first time.

````{tip}
A coding agent can do all of this for you.
Ask it the following, and review its changes before you commit them.

```text
Regenerate the project scaffold with Cookieplone and the answers saved in .cookieplone.json, keeping the customizations and the current code in it.
```
````

(pnpm-plugin-volto-steps-label)=

#### Update the project by hand

Make the following changes in the {file}`frontend` folder of your project, in this order.

##### Step 1: Switch to `pnpm` 12

In {file}`frontend/package.json`, update `packageManager`.

```diff
-  "packageManager": "pnpm@10.20.0"
+  "packageManager": "pnpm@12.30.1"
```

If you use corepack, run `corepack enable`, and `pnpm` switches to this version by itself in this folder.
Otherwise, install `pnpm` 12.

##### Step 2: Remove the `pnpm` field from {file}`package.json`

`pnpm` 12 no longer reads settings from {file}`package.json`.
In {file}`frontend/package.json`, remove the `pnpm` field.
The plugin provides the build script settings that Cookieplone generated in it.
Volto no longer needs the `overrides` for `react-refresh` and `@pmmmwh/react-refresh-webpack-plugin`, which install older versions than the ones that Volto uses.

```diff
-  "pnpm": {
-    "overrides": {
-      "@pmmmwh/react-refresh-webpack-plugin": "^0.5.15",
-      "react-refresh": "^0.14.2"
-    },
-    "ignoredBuiltDependencies": [
-      "@parcel/watcher"
-    ],
-    "onlyBuiltDependencies": [
-      "core-js",
-      "core-js-pure",
-      "cypress",
-      "es5-ext",
-      "esbuild",
-      "lightningcss-cli",
-      "unrs-resolver"
-    ]
-  },
```

Projects generated with older versions of Cookieplone may have a shorter list.

If you added settings of your own to the `pnpm` field, move them to {file}`frontend/pnpm-workspace.yaml` instead of removing them.
Convert `onlyBuiltDependencies`, `ignoredBuiltDependencies`, and `neverBuiltDependencies` to `allowBuilds`: packages allowed to run build scripts get `true`, and the others get `false`.
For example, these settings in {file}`frontend/package.json`:

```json
{
  "pnpm": {
    "onlyBuiltDependencies": ["my-native-package"],
    "ignoredBuiltDependencies": ["my-optional-tool"]
  }
}
```

become these in {file}`frontend/pnpm-workspace.yaml`:

```yaml
allowBuilds:
  my-native-package: true
  my-optional-tool: false
```

##### Step 3: Clean up {file}`.npmrc`

`pnpm` 12 reads only authentication and registry settings from {file}`.npmrc`.
In {file}`frontend/.npmrc`, remove the `public-hoist-pattern[]` lines that Cookieplone generated.
The plugin provides them.

```diff
-public-hoist-pattern[]=*eslint*
-public-hoist-pattern[]=*prettier*
-public-hoist-pattern[]=*stylelint*
-public-hoist-pattern[]=*cypress*
-public-hoist-pattern[]=babel-plugin-react-intl
-public-hoist-pattern[]=*babel-preset-razzle
```

Move any other setting, except authentication and registry settings, to {file}`frontend/pnpm-workspace.yaml`, using its camelCase name.
For example, `public-hoist-pattern[]=*my-tool*` becomes:

```yaml
publicHoistPattern:
  - '*my-tool*'
```

If {file}`.npmrc` is then empty, delete it.

##### Step 4: Add the plugin

From the {file}`frontend` folder, run:

```shell
pnpm add --config @plone/pnpm-plugin-volto
```

This adds the plugin to {file}`frontend/pnpm-workspace.yaml`.
Also add it to `minimumReleaseAgeExclude`, so you can get a new version of the plugin, such as one with a security fix, on the day it's released.

```yaml
configDependencies:
  '@plone/pnpm-plugin-volto': ^19.9.0

minimumReleaseAgeExclude:
  - '@plone/pnpm-plugin-volto'
```

This is an intentional trade-off: it allows security fixes to the plugin to be installed without delay, but also bypasses the minimumReleaseAge protection for all new versions of the plugin. If a release is compromised, it may be installed and execute immediately. Remove this entry if you prefer to retain the one-day delay for the plugin's releases.

If `pnpm add --config` fails with `ERR_PNPM_BAD_CONFIG_DEP`, the plugin was published less than a day ago.
Add the `minimumReleaseAgeExclude` entry first, then run the command again.

(pnpm-plugin-volto-docker-label)=

##### Step 5: Update {file}`frontend/Dockerfile`

The `builder` stage of {file}`frontend/Dockerfile` used to merge your project's `dependencies` into the {file}`package.json` of the `plone/frontend-builder` image, so the install used the image's `pnpm` version and settings.
Copy your project's {file}`package.json` as it is instead.
Then your project's `packageManager` sets the `pnpm` version of the build.
Update the `builder` stage as shown.

```diff
 COPY --chown=node packages/volto-my-project /app/packages/volto-my-project
-COPY --chown=node volto.config.js /app/
-COPY --chown=node package.json /app/package.json.temp
-COPY --chown=node mrs.developer.json /app/
-COPY --chown=node pnpm-workspace.yaml /app/
-COPY --chown=node pnpm-lock.yaml /app/pnpm-lock.yaml
+COPY --chown=node volto.config.js package.json mrs.developer.json pnpm-workspace.yaml pnpm-lock.yaml /app/

 RUN --mount=type=cache,id=pnpm,target=/app/.pnpm-store,uid=1000 <<EOT
     set -e
-    python3 -c "import json; orig_data = json.load(open('package.json.temp')); orig_deps = orig_data['dependencies']; data = json.load(open('package.json')); data['dependencies'].update(orig_deps); json.dump(data, open('package.json', 'w'), indent=2)"
-    rm package.json.temp
+    # Keep pnpm from asking to recreate the image's node_modules, when the
+    # project uses another pnpm version: there's no TTY here.
+    export CI=true
     pnpm dlx mrs-developer missdev --no-config --fetch-https
-    pnpm install && pnpm build:deps
+    pnpm install --frozen-lockfile
+    pnpm build:deps
     pnpm build
     # Remove devDependencies from node_modules/.pnpm before copying to runtime
-    CI=1 pnpm prune --prod
+    pnpm prune --prod
 EOT
```

Replace `volto-my-project` with the name of your project's add-on.
The {file}`frontend/Dockerfile` of an add-on repository generated with Cookieplone needs the same change.

In the last stage, update the `pnpm` version.
If your {file}`Dockerfile` also has a `corepack use` line, update its version too.

```diff
 RUN <<EOT
     set -e
     CI=1 npm i -g corepack@latest && corepack enable pnpm
-    CI=1 corepack prepare pnpm@10.20.0 --activate
+    CI=1 corepack prepare pnpm@12.30.1 --activate
 EOT
```

##### Step 6: Update CI and scripts

-   Update the `pnpm` version that your CI workflows install, for example in `pnpm/action-setup`, to `12.30.1`.
-   If your CI workflows, {file}`Makefile`, or {file}`Dockerfile` set `npm_config_*` environment variables, rename them to `pnpm_config_*`.
-   If they run `pnpm install --frozen-lockfile false`, use `pnpm install --no-frozen-lockfile` instead.

##### Step 7: Install and commit

From the root of your project, run:

```shell
make frontend-install
```

Commit all the changes, including {file}`frontend/pnpm-lock.yaml`.
Expect a large change in {file}`pnpm-lock.yaml`, because `pnpm` 12 rewrites it.

If the install fails, see {ref}`pnpm-plugin-volto-troubleshooting-label`.

#### Keep the plugin up to date

See also {doc}`../development/upgrade-volto`.

The version of the plugin matches the version of Volto, and it's released together with each Volto release.
Version 19.9.0 of the plugin has the settings of Volto 19.9.0.
{file}`pnpm-lock.yaml` pins the version you install, so your builds don't change by themselves.

When you upgrade Volto, upgrade the plugin to the same version.
Projects and add-ons generated with Cookieplone from Volto 19.9.0 on have a `make update-volto` command in {file}`frontend/Makefile` that does both.
It sets the Volto version in {file}`mrs.developer.json`, updates the plugin to the same version, and reinstalls.

```shell
make update-volto VERSION=19.9.0
```

Without `VERSION`, it uses the latest Volto release.
Commit the updated {file}`mrs.developer.json`, {file}`pnpm-workspace.yaml`, and {file}`pnpm-lock.yaml`.

To add the command to an existing project, add the following target to {file}`frontend/Makefile`.
Recipe lines must start with a tab.

```makefile
VERSION ?= latest

.PHONY: update-volto
update-volto: ## Update Volto to VERSION, the latest release by default, and @plone/pnpm-plugin-volto with it
	version="$(VERSION)"; \
	if [ "$$version" = "latest" ]; then version=$$(pnpm view @plone/volto version); fi; \
	echo "==> Updating Volto to $$version"; \
	node -e 'const fs = require("fs"); const file = "mrs.developer.json"; const data = JSON.parse(fs.readFileSync(file, "utf8")); data.core.tag = process.argv[1]; delete data.core.branch; fs.writeFileSync(file, JSON.stringify(data, null, 2) + "\n");' "$$version" && \
	pnpm add --config "@plone/pnpm-plugin-volto@^$$version"
	make install
```

To get a new version of the plugin without upgrading Volto, run `pnpm update @plone/pnpm-plugin-volto` from the {file}`frontend` folder, and commit the updated {file}`pnpm-lock.yaml`.
See the plugin's {file}`settings.json` for the full list of shared settings.

(pnpm-plugin-volto-troubleshooting-label)=

#### Troubleshooting the install

-   **`ERR_PNPM_MINIMUM_RELEASE_AGE_VIOLATION`.**
    Your {file}`pnpm-lock.yaml` has versions published less than a day ago, for example from a recent dependency update.
    `pnpm` adds them to `minimumReleaseAgeExclude` in {file}`frontend/pnpm-workspace.yaml` for you.
    Check the added entries, and run the install again.
    You can remove the entries once those versions are older than a day.
-   **`Ignored build scripts`.**
    One of your project's own dependencies has build scripts that aren't in `allowBuilds`.
    `pnpm` 10 skipped them with a warning, while `pnpm` 12 fails.
    Check whether the package needs them.
    Then either run `pnpm approve-builds` from the {file}`frontend` folder, or add the package to `allowBuilds` in {file}`frontend/pnpm-workspace.yaml`, with `true` or `false`.
-   **Unknown setting in {file}`pnpm-workspace.yaml`.**
    `pnpm` 12 fails when {file}`pnpm-workspace.yaml` has a setting it doesn't know, including settings that `pnpm` 11 removed.
    Remove the setting, or replace it with its new name.

#### What changed in `pnpm` 11 and 12

You don't need this section to upgrade, but it explains the changes behind the steps above, and new defaults that may affect your project.
See also {doc}`../conceptual-guides/pnpm`.

`pnpm` 11 changed where `pnpm` reads its settings, and some of its defaults:

-   It no longer reads settings from the `pnpm` field of {file}`package.json`.
-   `onlyBuiltDependencies`, `ignoredBuiltDependencies`, and `neverBuiltDependencies` were replaced by `allowBuilds`.
-   It reads only authentication and registry settings from {file}`.npmrc`.
-   It ignores `npm_config_*` environment variables, and reads `pnpm_config_*` instead.
-   An install fails if a dependency has build scripts and isn't listed in `allowBuilds`.
-   It requires Node.js 22 or later.
    Volto 19 already requires Node.js 24 or later.

`pnpm` 12 adds a few more changes:

-   It fails when {file}`pnpm-workspace.yaml` has a setting it doesn't know, if your project pins a `pnpm` version.
-   It no longer accepts `--frozen-lockfile false`.
-   It no longer writes SSH URLs of Git dependencies hosted on GitHub, GitLab, or Bitbucket to {file}`pnpm-lock.yaml`.

New defaults to know about:

-   **Recently published versions.**
    `pnpm` doesn't install a version published less than a day ago (`minimumReleaseAge`).
    This protects you from compromised releases, which are often found and removed soon after they're published.
    If you need a fix the day it's released, such as a security fix, allow that package only in {file}`frontend/pnpm-workspace.yaml`, and remove the entry once the release is older than a day.

    ```yaml
    minimumReleaseAgeExclude:
      - the-fixed-package
    ```

-   **Git and tarball dependencies.**
    `pnpm` blocks dependencies of your dependencies that come from Git repositories or tarball URLs (`blockExoticSubdeps`).
    Your own direct dependencies and workspace packages, such as the Volto core checked out by `mrs-developer`, aren't affected.
    If an add-on depends on a Git repository, ask its maintainers to publish that dependency to npm.
    Until then, you can set `blockExoticSubdeps: false` in {file}`frontend/pnpm-workspace.yaml`.
-   **Git dependencies over SSH.**
    {file}`pnpm-lock.yaml` now records Git dependencies hosted on GitHub, GitLab, or Bitbucket with HTTPS URLs.
    If a private repository needs SSH, configure Git to rewrite the URL on each machine that installs, for example with `git config --global url."git@github.com:".insteadOf "https://github.com/"`.

For all the changes, see the release notes of [`pnpm` 11.0.0](https://github.com/pnpm/pnpm/releases/tag/v11.0.0) and [`pnpm` 12.0.0](https://github.com/pnpm/pnpm/releases/tag/v12.0.0).

(upgrade-guide-vitest-4-label)=

### Vitest has been upgraded to version 4
```{versionchanged} Volto 19.9.0
```

Volto now uses {term}`Vitest` 4 for its unit tests, instead of Vitest 3.
The Vitest packages in Volto's {ref}`centralized pnpm catalog <centralized-pnpm-catalog-label>`, {program}`vitest`, {program}`@vitest/ui`, and {program}`@vitest/coverage-v8`, were updated to Vitest 4.
Vitest is a development dependency, so this change doesn't affect the code of the site that you build and deploy.

#### Why you should upgrade

Vitest 3 is affected by several security advisories, and no Vitest 3 release fixes them.
They're fixed only in Vitest 4.1.12 and later.

-   [GHSA-5gmw-xhrv-c9v3](https://github.com/advisories/GHSA-5gmw-xhrv-c9v3) and [GHSA-85c8-ppgw-ccpr](https://github.com/advisories/GHSA-85c8-ppgw-ccpr), both rated critical: prototype pollution in {program}`tinypool` that can lead to remote code execution.
    Every Vitest 3 release depends on {program}`tinypool` 1.x, and the fixes are only in {program}`tinypool` 2.1.2 and later.
    Vitest 4 no longer depends on {program}`tinypool`.
-   [GHSA-82fw-gwwq-j7x9](https://github.com/advisories/GHSA-82fw-gwwq-j7x9) and [GHSA-qxg6-89mg-rqv8](https://github.com/advisories/GHSA-qxg6-89mg-rqv8), both rated moderate: path traversal and code injection in {program}`@vitest/mocker`.
-   [GHSA-3g3m-2fjr-6pw4](https://github.com/advisories/GHSA-3g3m-2fjr-6pw4), rated moderate: a `glob` issue that {program}`@vitest/coverage-v8` Vitest 3 pulls in.

These advisories affect the machines that run your tests, such as your development computer and your CI runners.
{code}`pnpm audit` reports them for as long as your project installs Vitest 3.
For these reasons, you should upgrade your project to Vitest 4.

#### What happens if you don't upgrade

Projects and add-ons generated with {term}`Cookieplone` don't get their Vitest version from Volto.
Each add-on package declares its own version in its {file}`package.json`, for example `"vitest": "^3.1.2"`.
When you upgrade such a project to this version of Volto, it keeps Vitest 3.

Your tests continue to run as before.
Volto's shared Vitest configuration, {file}`vitest.config.mjs`, and its setup files work with both Vitest 3 and Vitest 4.
Your add-on runs its tests with its own Vitest 3, even though Volto, checked out in {file}`core`, now installs Vitest 4.

However, your project keeps the vulnerable packages described in the previous section in its {file}`pnpm-lock.yaml`.

#### Upgrade your project to Vitest 4

In the {file}`package.json` of each add-on package that runs tests with Vitest, take the Vitest version from Volto's catalog, instead of declaring your own.
In a project generated with Cookieplone, this file is {file}`frontend/packages/<your-add-on>/package.json`.
In an add-on generated with Cookieplone, this file is {file}`packages/<your-add-on>/package.json`.

```diff
   "devDependencies": {
-    "vitest": "^3.1.2"
+    "vitest": "catalog:"
   }
```

Do the same for {program}`@vitest/ui` and {program}`@vitest/coverage-v8`, if your add-on declares them.
With `catalog:`, your add-on always uses the same Vitest version as the Volto version that your project uses, so you don't need to update it by hand again.
This requires the {file}`.pnpmfile.cjs` file described in {ref}`centralized-pnpm-catalog-label`.

Then reinstall the dependencies.
In a project, run the following command from its root.

```shell
make frontend-install
```

In an add-on, run the following command from its root.

```shell
make install
```

Check that your add-on uses Vitest 4.

```shell
pnpm --filter <your-add-on> exec vitest --version
```

```{warning}
Don't use {code}`pnpm update vitest` to upgrade Vitest in a project or add-on generated with Cookieplone.
It adds a `catalog` section to {file}`pnpm-workspace.yaml`, which replaces Volto's catalog, so that the other `catalog:` dependencies no longer install.
If it already happened, remove the `catalog` section from {file}`pnpm-workspace.yaml`, and reinstall the dependencies.
```

Finally, run your tests, and fix the ones that fail.
The most common change in Vitest 4 is that a mock created with `vi.fn()` and an arrow function can no longer be called with `new`.
Such a test fails with an error such as `TypeError: ... is not a constructor`.
Use a regular function instead, as shown in the following example.

```diff
 vi.mock('universal-cookie', () => {
   const mCookie = {
     get: vi.fn(),
     remove: vi.fn(),
     set: vi.fn(),
   };
   return {
-    default: vi.fn(() => mCookie),
+    default: vi.fn(function () {
+      return mCookie;
+    }),
   };
 });
```

For the other changes, see the [Vitest 4 migration guide](https://github.com/vitest-dev/vitest/blob/v4.1.12/docs/guide/migration.md#vitest-4).

(nodejs-22-removed-label)=

### Removed support of Node.js 22
```{versionremoved} Volto 19.7.0
```

Node.js 26 is now an LTS version.
Following the {ref}`version policy <version-policy-node-js>`, Volto supports only the latest two LTS versions of Node.js, Node.js 24 and 26.
Support and CI testing for Node.js 22 was removed in Volto 19.7.0.
While the code base should still work on Node.js 22, it is no longer guaranteed or tested.

You should take the following actions for your Volto 19 projects.

-   Upgrade your development and CI environments to a supported Node.js LTS version, such as Node.js 24 or 26.
-   Update any Docker images, build agents, and project documentation that reference Node.js 22.
-   If you use Node.js 26, install {term}`corepack` with `npm i -g corepack@latest && corepack enable`, or install {term}`pnpm` directly with `npm install -g pnpm`, because Node.js 25 and later no longer include corepack.
    This applies to your local development environment, your CI, and your Docker images.

If you can't upgrade immediately, you may continue to run Volto 19 on Node.js 22 at your own risk, but be aware that issues specific to Node.js 22 will not be fixed in the Volto core CI or releases.

(nodejs-20-removed-label)=

### Removed support of Node.js 20
```{versionremoved} Volto 19.0.0-alpha.7
```

Support and CI testing for Node.js 20 was removed in Volto 19.0.0-alpha.7.
While the code base may still work on Node.js 20 in some cases, it is no longer guaranteed or tested.

You should take the following actions for your Volto 19 projects.

-   Upgrade your development and CI environments to a supported Node.js LTS version, such as Node.js 24 or 26.
-   Update any Docker images, build agents, and project documentation that reference Node.js 20.

If you can't upgrade immediately, you may continue to run Volto 19 on Node.js 20 at your own risk, but be aware that issues specific to Node.js 20 will not be fixed in the Volto core CI or releases.

(replace-razzle-with-volto-razzle)=

### Replace `razzle` with `@plone/razzle` (fork)
```{versionchanged} Volto 19.0.0-alpha.14
```

`@plone/razzle` is a fork of the upstream `razzle` package that contains Volto-specific fixes and patches.
Use `@plone/razzle` in your Volto 19 projects when either you need the Volto-compatible build behavior, or the Volto team provides temporary patches that are not yet merged upstream in Razzle.

For most projects, no action is required.
The fork maintains full compatibility with the original `razzle` package, preserving all CLI entry points such as `razzle start`, `razzle build`, and `razzle test`.

However, if you have customized Volto's internals in your project—for example, by importing internal modules directly from the `razzle` package such as `require('razzle/some/path')`—then you need to update those imports to reference `@plone/razzle` instead.

To verify whether your project requires updates, search for any direct references to internal `razzle` modules:

```shell
grep -R "require.*razzle/" -n --exclude-dir=node_modules || true
grep -R "from.*razzle/" -n --exclude-dir=node_modules || true
```

If you find any matches, check in particular:

-   build and Babel configurations, including {file}`babel.config.js`, {file}`.babelrc`, {file}`webpack.config.js`, and {file}`razzle.config.js`
-   any presets or plugins sections that import internal `razzle` modules
-   custom build scripts that reference `razzle` internals

```{note}
The fork exists so we can ship fixes and compatibility patches required by Volto, since the upstream is no longer maintained.
Our goal is to keep `@plone/razzle` compatible with the `razzle` public API.
```

### Replace `babel-preset-razzle` with `@plone/babel-preset-razzle`
```{versionchanged} Volto 19.0.0-alpha.14
```

`@plone/babel-preset-razzle` is a maintained fork of the original `babel-preset-razzle` package that contains Volto-specific fixes and patches.

You'll need to update the following files.

Update the npm configuration file {file}`frontend/.npmrc`.

```diff
- public-hoist-pattern[]=babel-preset-razzle
+ public-hoist-pattern[]=*babel-preset-razzle
```

Update the Storybook configuration file {file}`.storybook/main.js`.

```diff
- const scssPlugin = require('razzle-plugin-scss');
+ const scssPlugin = require('@plone/volto/webpack-plugins/webpack-scss-plugin');
- const createConfig = require('razzle/config/createConfigAsync.js');
+ const createConfig = require('@plone/razzle/config/createConfigAsync.js');
```

Finally, update your add-on file {file}`babel.config.js`.

```diff
-  const presets = ['razzle'];
+  const presets = ['@plone/razzle'];
```

### Replace `razzle-dev-utils` with `@plone/razzle-dev-utils`
```{versionchanged} Volto 19.0.0-alpha.28
```

`@plone/razzle-dev-utils` is a maintained fork of the original `razzle-dev-utils` package that contains Volto-specific fixes and patches.

To verify whether your project requires updates, search for any direct references to internal `razzle-dev-utils` modules:

```shell
grep -R "razzle-dev-utils" -n --exclude-dir=node_modules || true
```

### `pnpm` has been upgraded to version 10
```{versionchanged} Volto 19.0.0-alpha.7
```
`pnpm` has been updated to version 10 in the project boilerplate generated by Cookieplone.
This change improves performance and compatibility with the latest package management features.
`pnpm` 10 no longer runs lifecycle scripts.
If you have packages that use lifecycle scripts (such as `preinstall` or `postinstall`) in {file}`package.json`, you must configure `pnpm`'s [`onlyBuiltDependencies` setting](https://pnpm.io/10.x/settings#onlybuiltdependencies) to allow them.

Update your local `pnpm` installation to version 10 to ensure compatibility with the new project setup.

First, in {file}`frontend/package.json`, update as shown.

```diff
  "pnpm": {
    "overrides": {
      "@pmmmwh/react-refresh-webpack-plugin": "^0.5.15",
      "react-refresh": "^0.14.2",
    },
+   "ignoredBuiltDependencies": [
+      "@parcel/watcher"
+    ],
+    "onlyBuiltDependencies": [
+      "core-js",
+      "core-js-pure",
+      "cypress",
+      "es5-ext",
+      "esbuild",
+      "lightningcss-cli",
+      "unrs-resolver"
+    ]
  },
-  "packageManager": "pnpm@9.x",
+  "packageManager": "pnpm@10.20.0",
```

For a project, in {file}`frontend/Dockerfile`, update as shown.

```diff
diff --git a/frontend/Dockerfile b/frontend/Dockerfile
index c469fe9..c39a324 100644
--- a/frontend/Dockerfile
+++ b/frontend/Dockerfile
@@ -5,14 +5,12 @@ FROM plone/frontend-builder:${VOLTO_VERSION} AS builder
 COPY --chown=node packages/website /app/packages/website
 COPY --chown=node volto.config.js /app/
 COPY --chown=node pnpm-workspace.yaml /app/
-COPY --chown=node package.json /app/package.json.temp
+COPY --chown=node package.json /app/package.json
 COPY --chown=node mrs.developer.json /app/mrs.developer.json
 COPY --chown=node pnpm-lock.yaml /app/pnpm-lock.yaml

 RUN --mount=type=cache,id=pnpm,target=/app/.pnpm-store,uid=1000 <<EOT
     set -e
-    python3 -c "import json; orig_data = json.load(open('package.json.temp')); orig_deps = orig_data['dependencies']; data = json.load(open('package.json')); data['dependencies'].update(orig_deps); json.dump(data, open('package.json', 'w'), indent=2)"
-    rm package.json.temp
     make install
     pnpm build
     # This is necessary because the build is trying to recreate the node_modules folder
     # by telling it to CI=1 it will just recreate them
-    pnpm install --prod
+    CI=1 pnpm install --prod
```

### `superagent` has been upgraded to version 10
```{versionchanged} Volto 19
```

Volto upgraded `superagent` from `3.8.2` to `10.3.0`.
This is a major upgrade of the HTTP client used by Volto for API and SSR helper requests.

For most projects, no action is required if you only use the public request API, such as `get()`, `post()`, `query()`, `send()`, `set()`, `attach()`, `then()`, or `end()`.
However, newer `superagent` versions use stricter error handling, so projects with custom request wrappers or SSR integrations should review their error paths carefully.

Check your project and add-ons for direct `superagent` usage:

```shell
grep -R "from 'superagent'" -n --exclude-dir=node_modules .
grep -R 'require.*superagent' -n --exclude-dir=node_modules .
```

In particular, verify the following cases.

-   callbacks passed to `request.end()` do not assume that a response object is always present
-   redirect handling does not assume `error.response.headers.location` always exists
-   custom wrappers that inspect low-level request or response internals still behave correctly
-   file upload code and middleware around multipart requests still work as expected

If your code destructures the response directly in the callback, update it to handle missing responses safely.

```diff
- request.end((error, { body }) => {
+ request.end((error, { body } = {}) => {
```

Likewise, when reading redirect targets or headers from an error response, guard against missing nested values.

```diff
- const location = error.response.headers.location;
+ const location = error.response?.headers?.location;
```

After upgrading, test the code paths that use backend requests the most:

-   authentication and token-protected requests
-   redirects and URL checks in SSR
-   sitemap and robots generation
-   file and image downloads
-   file uploads and multipart forms

```{seealso}
[superagent releases](https://github.com/forwardemail/superagent/releases)
```

### New utility class `visually-hidden`

```{versionadded} Volto 19.0.0-alpha.10
```

A new global CSS utility class called `visually-hidden` [`@packages/components/src/styles/basic/utility.css`] has been introduced to Volto's SCSS base.

```{versionchanged} Volto 19
This CSS class was previously named `visually-hidden-volto`.
The suffix `-volto` was removed in Volto 19.
```

This class allows developers to visually hide elements while keeping them accessible to screen readers, improving accessibility for assistive technologies.

If your project, add-on, or custom theme already defines a `visually-hidden` class, or uses similar accessibility helpers, the new global definition may override or conflict with existing custom styles.
In which case, you should rename your custom implementation, or override Volto's default, as needed.
Also review any components that depend on hidden accessibility elements to ensure visual and functional consistency.

```{seealso}
[Add visually-hidden class #6356](https://github.com/plone/volto/pull/6356)
```

### Restored original `FileWidget` i18n message IDs
```{versionchanged} Volto 19.1.3 and Volto 19.1.6
The `msgid` keys renamed in Volto 19.1.3 were reverted to their original values.
```

Volto 19.1.3 in pull request [#7982](https://github.com/plone/volto/pull/7982) inadvertently renamed several `defineMessages` `id` keys in `FileWidget` and `RegistryImageWidget`.
Because the `id` is the key used to look up translations in the `.po` files, renaming it silently broke all existing translations for those strings, which then fell back to their English default.

Volto 19.1.6 restores the original `msgid` keys, so the long-standing translations apply again.
The `defaultMessage` (the visible English text) was also updated to more accessible wording, but that does not affect the translation lookup.

The renamed keys existed only in Volto 19.1.3, 19.1.4, and 19.1.5.
If your add-on or project referenced or translated any of those message IDs, update them to the restored keys.
- `Drop a file here or click to replace the existing file` was restored to `Drop file here to replace the existing file`, 
- `Drop a file here or click to upload` was restored to `Drop file here to upload a new file`, 
- `File upload area. Press Enter to open the file browser` was restored to `Press Enter to browse files from your computer.`.

```{seealso}
[Fix FileWidget i18n msgid breakage introduced in #7982 #8334](https://github.com/plone/volto/pull/8334)
```

(19-removed-support-for-loading-configuration-from-project-label)=

### Removed support for loading configuration from project
```{versionremoved} Volto 19
```
This breaking change fulfills [PLIP 6396](https://github.com/plone/volto/issues/6396).

The old fashioned project structure was deprecated in Volto 18.0.0-alpha.43, in favor of the "add-on driven development" in Plone.
It now uses a policy add-on package to configure your project, and is provided by [Cookieplone](https://github.com/plone/cookieplone).
The old fashioned structure was created by the deprecated `@plone/generator-volto` package, and was based on the Razzle setup using a middle-man project artifact.
There's nothing that limits to move all the config from a project to an add-on package.
See {ref}`upgrade-18-cookieplone-label` for details.


### Plone 5 is no longer tested
```{versionremoved} Volto 19
```

Volto 19 no longer includes automated tests for compatibility with Plone 5.
While it may still work with Plone 5 backends in some cases, we recommend upgrading to Plone 6 for full compatibility and support.

### Image component migration required
```{versionchanged} Volto 19
```

Raw `<img>` tags are now restricted in favor of the centralized `Image` component.

#### What changed

- All `<img>` tags in Volto core have been replaced with the `Image` component from `@plone/volto/components/theme/Image/Image`.
- A new ESLint rule (`no-restricted-syntax`) now prevents the use of raw `<img>` tags.
- This change prepares the code base for future image URL prefixing functionality.

#### Required action for add-ons

Replace all `<img>` tags with the `Image` component, as shown in the following example.

❌ Before. This code form will now trigger an ESLint error.

```jsx
<img src={imageUrl} alt="Description" className="my-image" />
```

✅ After

```jsx
import Image from '@plone/volto/components/theme/Image/Image';

<Image src={imageUrl} alt="Description" className="my-image" />
```

#### ESLint rule error message

The new ESLint rule will show the following error message when you use the `<img>` tag.

```console
Use the Image component from '@plone/volto/components/theme/Image/Image' instead of <img> tag.
```

### Removed packages `@plone/generator-volto`, `@plone/volto-guillotina`, and `@plone/volto-testing`
```{versionremoved} Volto 19
```

These packages have been removed from the Volto repository as they are no longer maintained:

- `@plone/generator-volto`: Deprecated in favor of [Cookieplone](https://github.com/plone/cookieplone)
- `@plone/volto-guillotina`: No longer actively maintained
- `@plone/volto-testing`: Testing functionality is now integrated directly in Volto core

### `@plone/client` was removed from the monorepo
```{versionremoved} Volto 19.0.0-alpha.33
```

`@plone/client` is no longer developed or released from the `main` branch of the Volto monorepo.
It is now developed and released from the `seven` branch, and is expected to be released as part of Plone 7.
Its documentation, when changed, will be backported to the `main` branch so that it can continue to be included in the main Plone 6 documentation at https://6.docs.plone.org/volto/client/index.html.

If your project uses it and still references it as a workspace package, remove those references from your root {file}`package.json` scripts and workspace-specific tooling.
Use published packages from npm instead of workspace links when upgrading existing setups.

### Removed language settings
```{versionremoved} Volto 19
```

The `defaultLanguage` and `isMultilingual` settings have been removed.
Instead, these values are fetched from the backend API.
The `supportedLanguages` setting now only controls which locales are included in the build.

### Related items are shown by default

The default value of the `showRelatedItems` setting was changed to `true`,
which means that a component showing related items will be shown below content.

If you'd like to keep it disabled (perhaps because you already have a custom component that does the same thing), you can set it to `false` in your add-on configuration:

```js
config.settings.showRelatedItems = false;
```


### Renamed literal "Head title" to "Kicker" in Teaser block
```{versionadded} Volto 19.0.0-alpha.3
```

The default (English) literal "Head title" in the `teaser` block has been renamed to "Kicker" for accuracy and clarity.
The `head_title` property and the translation id (`head_title`) in the `teaser` block settings has been kept for backwards compatibility.

### `@plone/components` was updated to the latest alphas developed for Seven
```{versionadded} Volto 19.0.0-alpha.6
```
`@plone/components` is in active development for Seven and has been updated to the latest alphas.
Check the breaking changes issued for this package in its changelog.
It is recommended that you use the released npm versions instead of the workspace protocol, unless you need a specific feature or fix that is not released yet.

### `AlignWidget` and `ButtonsWidget` are now Semantic UI-free
```{versionadded} Volto 19.0.0-alpha.10
```

The `AlignWidget` and `ButtonsWidget` components have been refactored to remove their dependency on Semantic UI.
They are now based on the `@plone/components` library and refactored into TypeScript.
To differentiate them from the old Semantic UI-based widgets, they use different `classNames`, too.
This allows you to continue using the old widgets in either a shadow or customized version, if needed, without CSS conflicts.

### `Size`, `blockWidth`, and `blockAlignment` widgets added
```{versionadded} Volto 19.0.0-alpha.10
```

Three new widgets have been added based on the `ButtonsWidget` from `@plone/components`:
`size` widget
:   For selecting size options of either `small`, `medium`, or `large`.

`blockWidth` widget
:   For selecting block width options of either `narrow`, `default`, `layout`, or `full`.

`blockAlignment` widget
:   For selecting block alignment options of either `left`, `center`, or `right`.

They are available in the global widgets configuration and can be used in your add-ons.
They all are meant to be used using the `StyleWrapper` with custom CSS properties.

### Forked Razzle SCSS plugin to avoid the log to be flooded with deprecation warnings
```{versionadded} Volto 19.0.0-alpha.14
```

The `sass` package maintainers decided include a variety of deprecations during the last years in preparation for the future `sass` 2.0 release, based on `dart-sass`.
These deprecation warnings are shown during the build process, flooding the log (once per future violation in your code) with useless information that does not help developers to identify real problems.
To avoid this, we have forked the `razzle-plugin-scss` package and removed the deprecation warnings from the build log.
We pinned the version of `sass` to `1.32.0`, which is the one before they introduced the deprecation warnings.
It is unlikely that using this version will cause problems since no real new features were added in later versions that are relevant for Volto developers.
In case that you need a later version of `sass` in your project or add-on, you can override it in your project's {file}`package.json` file.

Update the Storybook configuration file {file}`.storybook/main.js`.

```diff
- const scssPlugin = require('razzle-plugin-scss');
+ const scssPlugin = require('@plone/volto/webpack-plugins/webpack-scss-plugin');
```

### Table block is now wrapped with containers to support horizontal scrolling on small viewports
```{versionadded} Volto 19.0.0-alpha.26
```

To support horizontal scrolling of tables on small viewports, the table block is now wrapped with containers that allow horizontal scrolling when the table width exceeds the viewport width.

```html
<div className="block slate-table">
  <div className="block-inner-container">
    <table>
      <!-- table content -->
    </table>
  </div>
</div>
```

In the past, the table block was a direct child of the content area.
If you had custom styles for the table block that assumed it was a direct child of the content area, then adjust your CSS styles accordingly.

(centralized-pnpm-catalog-label)=

### Centralized pnpm catalog
```{versionadded} Volto 19.0.0-alpha.28
```

If you created your project with Cookieplone prior to December 22 2025, you must update it to support the new centralized pnpm catalog.
Add the file :file:`.pnpmfile.cjs` to either the :file:`frontend` project folder or the root of the add-on with the following content:

```js
/* eslint-disable */
const fs = require('fs');
const path = require('path');

const catalogPath = path.resolve(__dirname, 'core/catalog.json');
let catalog = {};
if (fs.existsSync(catalogPath)) {
  const catalogData = fs.readFileSync(catalogPath, 'utf-8');
  catalog = JSON.parse(catalogData);
} else {
  console.error('Catalog file does not exist at:', catalogPath);
}

module.exports = {
  hooks: {
    updateConfig(config) {
      if (config.catalogs) {
        config.catalogs.default ??= catalog;
      }
      return config;
    },
  },
};
```

You can also re-run the Cookieplone generator with the same name metadata as your project to get the new file and structure, and move your code into it.

### The image component now includes the original image only if necessary
```{versionadded} Volto 19.0.0-alpha.29
```

The `Image` component has been optimized to include the original image URL only when necessary.
Now it is only included if the image does not have all the defined scales present, which could happen if the image uploaded originally is smaller than the defined scales.
In other scenarios where all the scales are present, including the original image could lead the browser to choose it over the scaled versions, impacting performance.
This happened especially in high-density resolution screens where the largest scale available was not enough for the browser to pick a scaled version.

This is a breaking change for projects that relied on the original image always being present, for example, in those projects where the original image was always included for large displays, such as televisions or wide-screen displays.
A pair of additional scales were added to cover those use cases, enough to cover the highest density screens at the largest common resolutions.
Additionally, if your project relied on the original image to always be present, then you need to either add an additional scale to cover your use case, run the upgrade steps defined in `plone.volto>=6.0.0a0`, or, in Plone 6.2, to use the new image scales named `2k` and `4k`.

### 401 unauthorized error route handling behaviors have changed
```{versionadded} Volto 19.0.0-alpha.32
```

The handling of 401 Unauthorized errors for anonymous users has been changed to improve the user experience.
Previously, when an anonymous user attempted to access a resource that required authorization, the 401 unauthorized error page would be displayed.
Now the user will be redirected to the login page.
This matches Plone 6 Classic UI behavior and aligns with user expectations.

An authenticated user who attempts to access a protected resource for which they lack permission will still see an Unauthorized error page.

### Replaced old drag-and-drop libraries
```{versionadded} Volto 19.0.0-alpha.30
```

The `react-dnd`, `react-dnd-html5-backend`, and `react-sortable-hoc` libraries were replaced with `dnd-kit`.
These libraries provided drag-and-drop functionality in several components, but were no longer maintained.
If you have shadows of any of these components, they need to be updated:

- {file}`Contents.jsx`
- {file}`ContentsIndexHeader.jsx`
- {file}`ContentsItem.jsx`
- {file}`Field.jsx`
- {file}`ArrayWidget.jsx`
- {file}`SelectStyling.jsx`

The following libraries are no longer available to be loaded using `injectLazyLibs`: `reactDnd`, `reactDndHtml5Backend`, and `reactSortableHOC`.
Add-ons which use them need to include them as a dependency in {file}`package.json`, and take care of adding them to `config.settings.loadables`.

For example:

```js
import loadable from '@loadable/component';

config.settings.loadables.reactDnd = loadable.lib(() => import('react-dnd'));
config.settings.loadables.reactDndHtml5Backend = loadable.lib(() => import('react-dnd-html5-backend'));
config.settings.loadables.reactSortableHOC = loadable.lib(() => import('react-sortable-hoc'), {
  ssr: false,
});
```

Or, these add-ons can be updated to use a maintained drag-and-drop library.


### The "AutoSave" feature has been marked as experimental and opt-in by default
```{versionadded} Volto 19.0.0-alpha.32
```

The "AutoSave" feature, which automatically saves content changes locally (localstorage) at regular intervals, has been marked as experimental in Volto 19.
This is due to the need for further testing and refinement based on user feedback.
It seems that there are still some edge cases that need to be addressed to ensure a smooth user experience.

If you want to enable it in your project, you can set the `config.experimental.saveAsDraft` setting to `true` in your add-on configuration:

```js
config.experimental.saveAsDraft = true;
```

### Some tests need to add a `CookiesProvider`

Components which use the `useCookies` hook from `react-cookie` now expect an explicit `CookiesProvider`.
You might need to add this in some unit tests.

```js
import { CookiesProvider } from 'react-cookie';

const { container } = render(
  <CookiesProvider>
    <!-- your component being tested -->
  </CookiesProvider>
);
```

(upgrading-to-volto-18-x-x)=

## Upgrading to Volto 18.x.x

(upgrade-18-cookieplone-label)=

### Cookieplone is now the recommended project and add-on generator for Volto 18

```{versionadded} Volto 18.0.0-alpha.43
```

[Cookieplone](https://github.com/plone/cookieplone) is now the recommended way to develop Volto projects, using it as a boilerplate project generator.
Cookieplone uses the frontend code installed using `pnpm` instead of `yarn`.
This affects the way that the Plone Release Team generates the Sponsored OSS Docker images, since they must be compatible with the `pnpm` setup.

Since Volto `18.0.0-alpha.43`, the Docker image [`plone-frontend`](https://hub.docker.com/r/plone/plone-frontend) uses `pnpm`.

To migrate your projects to the new setup, take the following steps.

1.  From the root of your project, create the new project structure with Cookieplone using the `frontend_addon` template using the following command.

    ```shell
    pipx run cookieplone frontend_addon
    ```

1.  Take the contents of the {file}`src` folder in the old structure, and copy them over to `packages/<your-addon-name>/src/`.

```{seealso}
-   {doc}`../development/add-ons/create-an-add-on-18`
-   [update for Volto 18 codesyntax/volto-maplibre-block#4](https://github.com/codesyntax/volto-maplibre-block/pull/4)
-   [update for volto 18 codesyntax/volto-countup-block#5](https://github.com/codesyntax/volto-countup-block/pull/5)
```

For developers that won't migrate their projects to the new setup with `pnpm` instead of `yarn`, the Release Team will generate a new Docker image named `plone-frontend:18-yarn` for the Volto 18 series of alpha releases.

Support for `yarn` will be dropped in Volto 19.

```{deprecated} Volto 18.0.0-alpha.43
The `yarn`-based generator [`@plone/generator-volto`](https://www.npmjs.com/package/@plone/generator-volto) package and project boilerplates generated from it are deprecated and will not receive any further updates.
The recommended way of generating a boilerplate project is [Cookieplone](https://github.com/plone/cookieplone).
Please update your code to use the `pnpm`-based setup.
```

### Node.js version support: adding 22, dropping 18

Added support for Node.js 22.
It is the long-term support (LTS) release effective 2024-10-29.

Long-term support for {term}`Node.js` 18 by the Node.js community will end on 2025-04-30.
Volto 18 no longer supports Node.js 18, since Volto only supports the latest two LTS versions.
Volto might continue to work on Node.js 18, but it is not tested in CI.

Please update your projects to a supported Node.js version, either 20 or 22.
Version 22 is recommended, as the latest LTS version of Node.js.


### Volto's internal `dependencies` and `devDependencies` are now properly sorted out

```{deprecated} Volto 18.0.0-alpha.43
This step is only valid for projects that continue to use the `yarn`-based generator and haven't updated to Cookieplone `pnpm`-based setups.
See {ref}`upgrade-18-cookieplone-label` for details.
```

Volto internal `dependencies` and `devDependencies` have been correctly sorted out.
This means that Volto no longer will force `devDependencies` as `dependencies` just to make sure that they get installed in Volto projects.
This provoked undesired hoisting problems, and forced the build to not behave correctly in some situations.
This also aligns with the best practices in the JavaScript world, and will make the packagers work better.

This change means that your projects will now have to declare all their dependencies.
For this purpose, we have developed a {ref}`new utility <upgrade-guide-new-dependencies-synchronizer-label>` that synchronizes the `dependencies` and `devDependencies` of your projects with those in Volto core.
It is mandatory that you run the utility to make Volto version 18.0.0-alpha.21 or later work in your projects.
This opens the door to use {term}`pnpm` in projects, too, and other goodies.

```{versionremoved} Volto 18.0.0-alpha.33
The setting `config.settings.serverConfig.extractScripts.errorPages` has been removed.
```

Now scripts are added to error pages, regardless of whether they are in production mode.
This setting is no longer necessary.


(upgrade-guide-new-dependencies-synchronizer-label)=

### New dependencies synchronizer

```{deprecated} Volto 18.0.0-alpha.43
This step is only valid for projects that continue to use the `yarn`-based generator and haven't updated to Cookieplone `pnpm`-based setups.
See {ref}`upgrade-18-cookieplone-label` for details.
```

```{versionadded} Volto 18.0.0-alpha.21
```

```{versionadded} @plone/scripts 3.6.1
```

Volto now has a script to ease the upgrades in Volto projects, called `volto-update-deps`.
It's included as part of the `@plone/scripts` package.
This script synchronizes the local dependencies of your project with those in Volto core.
It preserves your dependencies.

To run the procedure, in your project's `package.json`, update the `@plone/volto` version to the one to which you want to upgrade, such as `18.0.0-alpha.21`.
Then update the version of `@plone/scripts` to at least version `3.6.1`.
The following example shows the minimum valid versions to use under the `dependencies` key.

```json
"dependencies": {
  "@plone/volto": "18.0.0-alpha.21",
  "@plone/scripts": "^3.6.1"
}
```

Then run `yarn` in your project to update the packages.

```shell
yarn
```

After this, the `volto-update-deps` script will be available in your environment.
Now you can run the script to synchronize dependencies:

```shell
yarn volto-update-deps
```

It should synchronize the versions in your project's `dependencies` and `devDependencies` with those in Volto core.
It will add the missing ones, and update the current ones.
It will preserve the existing ones.
It is recommended that you check the resultant changes to assess that everything is fine.
Run yarn again to update the versions.

```shell
yarn
```

Verify that your project works well by running the development server.

```shell
yarn start
```

### Volto runs now on React 18.2.0

We have updated Volto to use React 18.
This has been the latest published stable version since June 2022.
This aligns Volto with the latests developments in the React ecosystem and opens the door to up to date software and React features, like client side `Suspense` and others:

- Concurrent rendering in client (Suspense)
- Automatic batching updates
- Transitions
- New hooks `useId`, `useTransition`, `useDeferredValue`, `useSyncExternalStore`, and other hooks

### `draftJS` dependency and `text`, `table`, and `hero` blocks removed

In Volto 16, the `text` block powered by the `Draft.js` library was deprecated, and it was announced that it would be removed in Volto 18.
Two other blocks, `table` and `hero`, that depended on `Draft.js` were also removed.

If you still need these blocks in your site, you can copy over the block code and settings into your project.
You can also migrate these blocks to use either `slate` or `slateTable` blocks.
The `hero` block can be replaced by the `teaser` block, but a migration is also needed.
See {ref}`existing-projects-using-core-draftjs-opting-to-migrate-to-slate`.

### `react-portal` dependency removed

`react-portal` is deprecated and it was removed from Volto.
The Volto code that relied on it was mainly CMS UI components.
If your project relies on it, either in your code or the shadowed components you may have, you should update to use the standard React API, `createPortal`.
You can update your shadows taking the modified components as templates.
As a last resort, you can install `react-portal` as a dependency of your project.
However, this is discouraged, because the React 18 rendering could have unexpected side effects.
It is recommended that you use the React API instead.

### `@plone/registry` moved to ESM

`@plone/registry` and [other packages on which Volto depends](https://github.com/plone/volto/tree/main/packages) are now stand-alone releases in the monorepo structure released in 18.0.0-alpha.4.

Also, the `@plone/registry` package has been moved to ESM.
The add-on registry scripts have also been refactored to TypeScript.
For maximum compatibility with CommonJS builds, the default exports have been moved to named exports.
The modules affected are now built, and the import paths have changed, too.
These changes force some import path changes that you should patch in your Plone project or add-on boilerplates.

```{note}
As always, when something changes in the boilerplate project generator, you may generate a new project with Cookieplone and move your code into it, instead of manually editing multiple files.
See {ref}`upgrade-18-cookieplone-label` for details.
```

For example, in your project's {file}`.eslintrc.js`:

```diff
 const fs = require('fs');
 const projectRootPath = __dirname;
-const AddonConfigurationRegistry = require('@plone/registry/src/addon-registry');
+const { AddonRegistry } = require('@plone/registry/addon-registry');

 let voltoPath = './node_modules/@plone/volto';

@@ -17,15 +17,15 @@ if (configFile) {
     voltoPath = `./${jsConfig.baseUrl}/${pathsConfig['@plone/volto'][0]}`;
 }

-const reg = new AddonConfigurationRegistry(__dirname);
+const { registry } = AddonRegistry.init(__dirname);

 // Extends ESlint configuration for adding the aliases to `src` directories in Volto addons
-const addonAliases = Object.keys(reg.packages).map((o) => [
+const addonAliases = Object.keys(registry.packages).map((o) => [
   o,
-  reg.packages[o].modulePath,
+  registry.packages[o].modulePath,
 ]);

-const addonExtenders = reg.getEslintExtenders().map((m) => require(m));
+const addonExtenders = registry.getEslintExtenders().map((m) => require(m));

       alias: {
         map: [
           ['@plone/volto', '@plone/volto/src'],
-          ['@plone/volto-slate', '@plone/volto/packages/volto-slate/src'],
-          ['@plone/registry', '@plone/volto/packages/registry/src'],
-          ['@plone/types', '@plone/volto/packages/types'],
+          ['@plone/volto-slate', '@plone/volto-slate/src'],
           ...addonAliases,
           ['@package', `${__dirname}/src`],
```

Also in the Storybook configuration {file}`.storybook/main.js`.

```diff
-    const AddonConfigurationRegistry = require('@plone/registry/src/addon-registry');
+    const { AddonRegistry } = require('@plone/registry/addon-registry');

-    const registry = new AddonConfigurationRegistry(projectRootPath);
+    const { registry } = AddonRegistry.init(projectRootPath);
```

```{versionadded} Volto 18.0.0-alpha.47
```

```{versionadded} @plone/registry 3.0.0-alpha.0
```

### Upgraded Slate libraries

The support libraries for Slate integration have been upgraded, mainly for bug fixes.
This is a breaking change.
The deprecated prop `value` in the main editor component setting is no longer supported, and has been replaced by `initialValue`.

If you use this component in your add-ons or projects directly, you need to replace the name of the prop.

```{note}
In your add-ons and projects, we advise you to always use the public components provided by Volto, instead of directly using the support libraries packaged in Volto.
```

### Remove the disabled property from fields in the source content in babel view

This change improves UX of the Babel view (translation form) since a disabled field cannot be selected to be copied over.

### `volto-slate` Cypress helpers moved to its own module

There were some Cypress helpers for `volto-slate` along with the other definitions of Cypress commands.
The Cypress command definitions are intended to be loaded only once, whereas the helpers can be imported any number of times.
Therefore, we moved the helpers to its own module:

```js
import { slateBeforeEach } from '@plone/volto/cypress/support/commands';
```

becomes:

```js
import { slateBeforeEach } from '@plone/volto/cypress/support/helpers';
```

### Storybook 8

Storybook was upgraded from version 6 to 8 in core and in the project generator.
This section is relevant if you have Storybook stories in your project or add-on.
The versions will be upgraded automatically using the `volto-update-deps` script.
The configuration of your project must also be updated with the new one.
Replace the `.storybook` folder in your project with this one:

https://github.com/plone/volto/tree/5605131868689778bbdca0c3003a40cb9f153c1a/packages/generator-volto/generators/app/templates/.storybook

Finally, in your project's or add-on's {file}`package.json` file, update the `scripts` key with the key/value pairs, as shown in the following diff.

```diff
-    "storybook": "start-storybook -p 6006",
-    "build-storybook": "build-storybook"
+    "storybook": "storybook dev -p 6006",
+    "build-storybook": "storybook build"
```

```{seealso}
[Migration guide from Storybook 6.x to 8.0](https://github.com/storybookjs/storybook/blob/v8.6.14/docs/migration-guide/from-older-version.mdx)
```

If you haven't customized the configuration, the migration is straightforward.
The stories format (CSF) is almost the same.
However, writing stories directly in MDX was removed in Storybook 8.
The `.stories.mdx` extension is no longer supported.

```{note}
Although it is technically possible to keep the old version running, the script `volto-update-deps` will try to update to Storybook 8 every time you run it.
```

### Form component passes down `id` of the current fieldset

There was a bug where a fieldset's generated value would be not valid.
This has been fixed by passing down the `id` instead of the `title` to the fieldset's value.
If your tests rely on the old fieldset's generated value for selecting fields, your tests could break, in which case you should amend them to use the updated fieldset's value instead.

### Changes from the original slots feature

Now `config.getSlots` in the configuration registry takes the argument `location` instead of `pathname`.
This allows more expressive conditions to fulfill the use case of the `Add` form.

### Improve container detection

The mechanism to detect if a block is a container or not has been improved and the config setting `config.settings.containerBlockTypes` is no longer needed, and core won't check for it anymore.

### New naming convention for `Makefile` commands

A new naming convention for `Makefile` commands has been implemented in Volto 18.
This convention has been applied to all Volto tools, including the new boilerplate generators that use cookiecutter.
The conventions is as follows:

- Use kebab-case, where each word is separated by a hyphen.
- Use hierarchical or taxonomic ranking, where the thing being operated upon is defined by `[thing]-[subthing]-[subsubthing]`.
- `[thing]` may be omitted when it is the project itself.
- The final term is the action to be performed upon the `[thing]`.

Every Makefile command now has a description.
To view a complete list of Makefile commands with their description, you can issue the following command.

```shell
make help
```

The following table lists the old and new Makefile commands and the new commands' description.

| Command | Revised Command | Revised Description | Comments |
|---|---|---|---|
| help | help | Show this help |  |
| start | start | Starts Volto, allowing reloading of the add-on during development |  |
| start-frontend |  |  | Removed |
| build | build | Build a production bundle for distribution | Added |
| build-frontend |  |  | Removed |
| test | test | Run unit tests |  |
| clean | clean | Clean development environment |  |
| setup | install | Set up development environment | Renamed to be consistent with the add-on setups |
| bin/python | bin/python | Create a Python virtual environment with the latest pip, and install documentation requirements |  |
| docs-clean | docs-clean | Clean current and legacy docs build directories, and Python virtual environment |  |
| docs-news | docs-news | Create or update the symlink from docs to volto package |  |
| docs-html | docs-html | Build html |  |
| docs-livehtml | docs-livehtml | Rebuild Sphinx documentation on changes, with live-reload in the browser |  |
| docs-linkcheck | docs-linkcheck | Run linkcheck |  |
| docs-linkcheckbroken | docs-linkcheckbroken | Run linkcheck and show only broken links |  |
| docs-vale | docs-vale | Install (once) and run Vale style, grammar, and spell checks |  |
| rtd-pr-preview | docs-rtd-pr-preview | Build previews of pull requests that have documentation changes on Read the Docs via CI |  |
| docs-test | docs-test | Clean docs build, then run linkcheckbroken, vale |  |
| copyreleasenotestodocs | release-notes-copy-to-docs | Copy release notes into documentation |  |
| storybook-build | storybook-build | Build Storybook |  |
|  | storybook-start | Start Storybook server on port 6006 | Added |
| patches |  |  | Removed |
| cypress-install | cypress-install | Install Cypress for acceptance tests |  |
| build-deps | build-deps | Build dependencies |  |
| corepackagebump |  |  | Removed |
| start-backend-docker | backend-docker-start | Starts a Docker-based backend for development |  |
| start-backend-docker-detached | backend-docker-detached-start | Starts a Docker-based backend in detached mode (daemon) |  |
| stop-backend-docker-detached | backend-docker-detached-stop | Stops the Docker-based backend in detached mode (daemon) |  |
| start-backend-docker-no-cors | backend-docker-start-no-cors | Starts the Docker-based backend without CORS in detached mode (daemon) |  |
| start-frontend-docker | frontend-docker-start | Starts a Docker-based frontend for development |  |
| start-backend-docker-guillotina |  |  | Removed |
| stop-backend-docker-guillotina |  |  | Removed |
| start-test-acceptance-frontend-dev | acceptance-frontend-dev-start | Start acceptance frontend in development mode |  |
| test-acceptance-server | acceptance-backend-start | Start backend acceptance server |  |
| start-test-acceptance-server | ci-acceptance-backend-start | Start backend acceptance server in headless mode for CI |  |
| start-test-acceptance-frontend | acceptance-frontend-prod-start | Start acceptance frontend in production mode |  |
| test-acceptance | acceptance-test | Start Cypress in interactive mode |  |
| test-acceptance-headless | ci-acceptance-test | Run Cypress tests in headless mode for CI |  |
| full-test-acceptance | ci-acceptance-test-run-all | With a single command, start both the acceptance frontend and backend acceptance server, and run Cypress tests in headless mode |  |
| start-test-acceptance-frontend-seamless | deployment-acceptance-frontend-prod-start | Start acceptance frontend in production mode for deployment |  |
| test-acceptance-seamless | deployment-acceptance-test | Start Cypress in interactive mode for tests in deployment |  |
| start-test-acceptance-web-server-seamless | deployment-acceptance-web-server-start | Start the reverse proxy (Traefik) on port 80 for deployment |  |
| full-test-acceptance-seamless | deployment-ci-acceptance-test-run-all | Run in one command the backend, frontend, and the cypress tests in headless mode for CI for deployment |  |
| start-test-acceptance-frontend-project | project-acceptance-frontend-prod-start | Start acceptance frontend in production mode for project tests |  |
| start-test-acceptance-server-coresandbox | coresandbox-acceptance-backend-start | Start backend acceptance server for core sandbox tests |  |
| start-test-acceptance-frontend-coresandbox | coresandbox-acceptance-frontend-prod-start | Start acceptance frontend in production mode for core sandbox tests |  |
| start-test-acceptance-frontend-coresandbox-dev | coresandbox-acceptance-frontend-dev-start | Start acceptance frontend in development mode for core sandbox tests |  |
| test-acceptance-coresandbox | coresandbox-acceptance-test | Start Cypress in interactive mode for core sandbox tests |  |
| test-acceptance-coresandbox-headless | coresandbox-ci-acceptance-test | Run Cypress tests in headless mode for CI for core sandbox tests |  |
| full-test-acceptance-coresandbox | coresandbox-ci-acceptance-test-run-all | With a single command, run the backend, frontend, and the Cypress tests in headless mode for CI for core sandbox tests |  |
| start-test-acceptance-server-multilingual | multilingual-acceptance-backend-start | Start backend acceptance server for multilingual tests |  |
| start-test-acceptance-frontend-multilingual | multilingual-acceptance-frontend-prod-start | Start acceptance frontend in production mode for multilingual tests |  |
| test-acceptance-multilingual | multilingual-acceptance-test | Start Cypress in interactive mode for multilingual tests |  |
| test-acceptance-multilingual-headless | multilingual-ci-acceptance-test | Run Cypress tests in headless mode for CI for multilingual tests |  |
| full-test-acceptance-multilingual | multilingual-ci-acceptance-test-run-all | With a single command, run the backend, frontend, and the Cypress tests in headless mode for CI for multilingual tests |  |
| start-test-acceptance-server-seamless-multilingual | deployment-multilingual-acceptance-backend-start | Start backend acceptance server for multilingual tests for deployment |  |
| start-test-acceptance-frontend-seamless-multilingual | deployment-multilingual-acceptance-frontend-prod-start | Start acceptance frontend in production mode for multilingual tests for deployment |  |
| test-acceptance-seamless-multilingual | deployment-multilingual-acceptance-test | Start Cypress in interactive mode for multilingual tests for deployment |  |
| test-acceptance-seamless-multilingual-headless | deployment-multilingual-ci-acceptance-test | Run Cypress tests in headless mode for CI for multilingual tests for deployment |  |
| full-test-acceptance-seamless-multilingual | deployment-multilingual-ci-acceptance-test-run-all | With a single command, run the backend, frontend, and the Cypress tests in headless mode for CI for multilingual tests for deployment |  |
| start-test-acceptance-server-workingcopy | working-copy-acceptance-backend-start | Start backend acceptance server for working copy tests |  |
| start-test-acceptance-frontend-workingcopy | working-copy-acceptance-frontend-prod-start | Start acceptance frontend in production mode for working copy tests |  |
| test-acceptance-workingcopy | working-copy-acceptance-test | Start Cypress in interactive mode for working copy tests |  |
| test-acceptance-workingcopy-headless | working-copy-ci-acceptance-test | Run Cypress tests in headless mode for CI for working copy tests |  |
| full-test-acceptance-workingcopy | working-copy-ci-acceptance-test-run-all | With a single command, run the backend, frontend, and the Cypress tests in headless mode for CI for working copy tests |  |
| start-test-acceptance-server-guillotina | guillotina-acceptance-backend-start | Start backend acceptance server for Guillotina tests |  |
| start-test-acceptance-frontend-guillotina | guillotina-acceptance-frontend-prod-start | Start acceptance frontend in production mode for Guillotina tests |  |
| test-acceptance-guillotina | guillotina-acceptance-test | Start Cypress in interactive mode for Guillotina tests |  |
| test-acceptance-guillotina-headless | guillotina-ci-acceptance-test | Run Cypress tests in headless mode for CI for Guillotina tests |  |
| full-test-acceptance-guillotina | guillotina-ci-acceptance-test-run-all | With a single command, run the backend, frontend, and the Cypress tests in headless mode for CI for Guillotina tests |  |
| start-test-acceptance-server-5 | plone5-acceptance-backend-start | Start backend acceptance server for Plone 5 tests |  |


The documentation has been updated as well to reflect this change.


### New image upload widget component

Previously the image upload widget component was integrated into the image block edit component.
Now the image upload widget component is its own component, and you can reuse it in other blocks.

If you shadow the image block edit component, make sure it continues to work as you expect, or update it to use the new image upload widget component.

The new image upload widget component's user experience also changed.
The input field is now a row of buttons.
The input field's placeholder text was moved above the buttons.
Together these changes improve usability both on small screens and in small containers, such as when the widget is in grid block elements.


### Renamed the `constants/Languages` module

`src/constants/Languages.js` has been renamed to `src/constants/Languages.cjs` since, in fact, it's a CommonJS module.
This change is needed for consistency with module suffixes in Volto core, in preparation for replacing Razzle with a modern builder.

The only Volto component that makes use of it is `PersonalPreferences`.
If you shadow it, then you should update this component.
For the rest, it is unlikely that your code refers to this module, since it's used internally by Volto itself.


### Renamed `test-setup-config` module

`test-setup-config.js` has been renamed to `test-setup-config.jsx` since, in fact, it contains JSX.
This change is needed for consistency with module suffixes in Volto core, in preparation for replacing Razzle with a modern builder.

It is unlikely that your code uses it, unless you heavily customized the Jest testing pipeline.


### Removed `react-share` library and `SocialSharing` component

The `react-share` library and `SocialSharing` component has not been used in the core since some time ago, and it is more suitable as an add-on and not in core.
If you still use it, you can add it to your main add-on dependency, and extract the `SocialSharing` component from Volto 17 as a custom component in your add-on code.


### Refactor of `FormValidation` module

The `packages/volto/src/helpers/FormValidation/FormValidation.jsx` module has been heavily refactored.
Some helper functions have been moved to `packages/volto/src/helpers/FormValidation/validators.ts`.
None of those functions were exported in the first place, so no imports will be broken.
If you shadowed the module {file}`packages/volto/src/helpers/FormValidation/FormValidation.jsx`, you should review it and update it accordingly.

```{seealso}
{doc}`../configuration/validation`
```

### Field validation for blocks

`BlockDataForm` component now gets a new prop `errors`.
This prop must be assigned with the new prop passed down from the blocks engine `blocksErrors`.
If not passed down, the block can't display any field validation error.

```jsx
// More component code above here

  const {
    block,
    blocksConfig,
    contentType,
    data,
    navRoot,
    onChangeBlock,
    blocksErrors,
  } = props;

return (
  <BlockDataForm
    block={block}
    schema={schema}
    title={schema.title}
    onChangeField={(id: string, value: any) => {
      onChangeBlock(block, {
        ...data,
        [id]: value,
      });
    }}
    onChangeBlock={onChangeBlock}
    formData={data}
    blocksConfig={blocksConfig}
    navRoot={navRoot}
    contentType={contentType}
    errors={blocksErrors}
  />
)
```

### `SchemaWidget` widget registration change

Previously in the widget mapping, the `SchemaWidget` was registered in the `id` object and assigned to the `schema` key.
Due to this common key name, this definition could leak the widget and be applied to unwanted fields.
The `SchemaWidget` is now registered under the `widget` object.
If you use it in your project or add-ons, you should update the field definition, and add the `widget` property.

```ts
// more form definition above...
schema: {
  title: 'Schema',
  widget: 'schema'
}
// rest of the form definition...
```

### Tags in slot

The `Tags` component has been moved to the `belowContent` slot.
It now receives the `content` property instead of the `tags` property.

### Table of Contents block markup change

The `View` component for the Table of Contents block was updated to use a `nav` element instead of a `div`.
If you've applied custom styles or shadowed this component, you might need to make adjustments.

### Update needed to project boilerplate generated with `@plone/generator-volto`

```{versionadded} Volto 18.0.0-alpha.42
Effective with Volto 18.0.0-alpha.42, a new feature introduced a breaking change in the boilerplates created using `@plone/generator-volto` 9.0.0-alpha.17 and earlier.
```

```{deprecated} Volto 18.0.0-alpha.43
The `yarn`-based generator [`@plone/generator-volto`](https://www.npmjs.com/package/@plone/generator-volto) package and project boilerplates generated from it are deprecated and will not receive any further updates.
The recommended way of generating a project boilerplate is [Cookieplone](https://github.com/plone/cookieplone).
Please update your code to use the `pnpm` based setup.
```

You need to change your {file}`razzle.config.js` file in the root of your boilerplate.

```diff
razzle.config.js
@@ -27,12 +27,14 @@ const customModifyWebpackConfig = ({
   webpackConfig,
   webpackObject,
   options,
+  paths,
 }) => {
   const config = modifyWebpackConfig({
     env: { target, dev },
     webpackConfig,
     webpackObject,
     options,
+    paths,
   });
   // add custom code here..
   return config;
```

The change involves adding a new `paths` argument to the `customModifyWebpackConfig` function.

### Added rule for ESlint to detect missing key property in iterators.

The `react/jsx-key` rule has been enabled in ESlint for catching missing `key` in JSX iterators.
You might catch some violations in your project or add-on code after running ESlint.
Adding the missing `key` property whenever the violation is reported will fix it.

### Add missing overrides to projects in `package.json`

This will fix some issues with Hot Module Reload in projects.
It's required in Volto `18.0.0-alpha.47` and later, otherwise the site breaks in development mode.
Add this object to the `pnpm` key in your project {file}`package.json`.

```json
  "pnpm": {
    "overrides": {
			"@pmmmwh/react-refresh-webpack-plugin": "^0.5.15",
			"react-refresh": "^0.14.2"
    }
  },
```

```{versionadded} Volto 18.0.0-alpha.47
```

```{versionadded} @plone/registry 3.0.0-alpha.0
```

### Deprecation notices for Volto 18

#### `@plone/generator-volto`

```{deprecated} Volto 18.0.0
```

The Node.js-based Volto project boilerplate generator is deprecated from Volto 18 onwards.
It is marked as deprecated, archived, and it won't receive any further updates.
Although you can still migrate your project to Volto 18 using this boilerplate, you should migrate to using [Cookieplone](https://github.com/plone/cookieplone).
See {ref}`upgrade-18-cookieplone-label` for details.


##### Alternative

Migrate your project to use a [Cookieplone](https://github.com/plone/cookieplone) boilerplate.

#### Volto project configurations

```{deprecated} Volto 18.0.0
```

Configuring Volto using {file}`src/config.js` at the project level is deprecated in Volto 18, and will be removed in Volto 19.

```{seealso}
See https://github.com/plone/volto/issues/6396 for details.
```

##### Alternative

You should configure your projects in a policy add-on.
You can move your project to use [Cookieplone](https://github.com/plone/cookieplone) which provides the necessary boilerplate for it.

#### Semantic UI

```{deprecated} Volto 18.0.0
```

The Semantic UI library is not maintained anymore, and will be removed in Plone 7.
You should no longer use Semantic UI in add-ons and projects.

```{seealso}
Related PLIPs:

- https://github.com/plone/volto/issues/6321
- https://github.com/plone/volto/issues/6323
```

##### Alternatives

You can use any supported component framework of your choice for implementing new components, especially in the public theme side.
If you create new widgets or components for the CMSUI—in other words, the non-public side—you should use the [`@plone/components`](https://github.com/plone/volto/tree/main/packages/components) library as an alternative.
Even though it's still in the development phase, it will be completed in the next few months, and will be supported in the future.

#### `lodash` library

```{deprecated} Volto 18.0.0
```

`lodash` is deprecated in Volto 18, and will be removed in Plone 7.

`lodash` has not received any updates since 2021.
It has performance issues from bloated bundles and it's not prepared for ESM.
Lots of `lodash` utility helpers can be replaced with vanilla ES.
These issues cause concern about its future maintainability.

In place of `lodash`, Plone 7 will use both the `lodash-es` library, which is ESM ready, and modern vanilla ES alternatives whenever possible.

##### Alternatives

```{seealso}
The following links suggest alternatives to `lodash`.

-   https://github.com/you-dont-need/You-Dont-Need-Lodash-Underscore
-   https://javascript.plainenglish.io/you-dont-need-lodash-how-i-gave-up-lodash-693c8b96a07c

If you still need some of the utilities in `lodash` and cannot use vanilla ES, you can use `lodash-es` instead.
```

#### `@loadable/component` and Volto `Loadables` framework

```{deprecated} Volto 18.0.0
```

`@loadable/component` and the Volto `Loadables` framework is deprecated in Volto 18, and will be removed from Plone 7.
It's a Webpack-only library, and it does not have Vite plugin support.
Since React 18, this library is no longer necessary, as it has the initial implementation of the "concurrent mode".
React 19 will further improve it and add more features around it.

##### Alternatives

Use plain React 18 lazy load features and its idioms for lazy load components.

```jsx
const myLazyComponent = lazy(()=> import('@plone/volto/components/theme/MyLazyComponent/MyLazyComponent'))

const RandomComponent = (props) => (
    <React.Suspense>
        <MyLazyComponent />
    </React.Suspense>
)
```

There's no support for pre-loading or lazy loading entire libraries as in `@loadable/component`.
With the removal of barrel imports files, as described in the next deprecation notice, it is now unnecessary.

#### Removal of barrel import files

```{deprecated} Volto 18.0.0
```

Volto previously used barrel imports, which are centralized files where other imports are re-exported, to improve the developer user experience.
With barrel imports, a developer only needs to remember to import from the re-exported place, not the full path.

Since the barrel imports directly import all the code, a lot of imports ended up in the same main chunk of code.
It became a bad practice.
Modern bundlers, such as Vite, rely upon the import path to determine whether to bundle code together or not, reducing the bundle size.

The barrel imports must be removed to increase the natural number of chunks that Volto divides on—especially on routes—resulting in code splitting done the right and natural way.
This forces us to rewrite all the imports everywhere—including core, projects, and add-ons—once we implement it.
The barrel imports files include the following in Volto.

-   {file}`src/components/index.js`
-   {file}`src/helpers/index.js`
-   {file}`src/actions/index.js`
-   {file}`src/hooks/index.js`

They also include the following in the `@plone/volto-slate` package.

-   {file}`src/actions/index.js`
-   {file}`src/editor/ui/index.js`
-   {file}`src/utils/index.js`

##### Alternative

Implement only direct imports in code, preparing now for the upcoming change.

```diff
-import { BodyClass } from '@plone/volto/helpers';
+import BodyClass from '@plone/volto/helpers/BodyClass/BodyClass';
```

Once this is implemented, a code modification will be provided for a smooth migration.


(volto-upgrade-guide-17.x.x)=

## Upgrading to Volto 17.x.x

### Ending support for Node.js 14 and 16

Long Term Support (LTS) for {term}`Node.js` 14 by the Node.js community ended in April 2023.
Long Term Support for Node.js 16 by the Node.js community ended in September 2023.
Volto 17 no longer supports Node.js 14 or 16.
Please update your projects to a supported Node.js version (18 or 20).
Version 18 is recommended, as the current LTS version of Node.js.

### Webpack 5

Volto 17 now uses Webpack 5.
If you customized `razzle.config.js` for your project to change Webpack configuration
or use Webpack plugins, you might need to make adjustments.

### Razzle upgraded to version `4.2.18`

Razzle has been upgraded to version `4.2.18`.
It is recommended that you update your project's dependency on Razzle to this version in order to avoid duplication.

### Upgraded linters, ESlint, Prettier and Stylelint

The main linters have been upgraded.
Once updated, you may find new violations in your project or add-on code.
It is recommended that you run again all the linters and fix all the violations once you update it to Volto 17.
Upgrade your local dependencies in projects and add-ons by editing your {file}`package.json` as follows:

```diff
"devDependencies": {
-    "eslint-config-prettier": "8.10.0",
+    "eslint-config-prettier": "9.0.0",
-    "eslint-plugin-prettier": "3.4.1",
+    "eslint-plugin-prettier": "5.0.0",
-    "prettier": "2.0.5",
+    "prettier": "3.0.3",
-    "stylelint": "14.0.1",
-    "stylelint-config-idiomatic-order": "8.1.0",
-    "stylelint-config-prettier": "8.0.1",
-    "stylelint-prettier": "1.1.2",
+    "stylelint": "15.10.3",
+    "stylelint-config-idiomatic-order": "9.0.0",
+    "stylelint-prettier": "4.0.2",
}
```


### TypeScript support in Volto

```{versionadded} Volto 17.0.0-alpha.27
```

We added full support of TypeScript in Volto core.

No existing code has been migrated.
You may write code in either JavaScript or TypeScript.
The choice is yours.

Previously developers had the option to support TypeScript only in their Volto add-ons.
Now it's available in Volto projects, as long as you upgrade your project dependencies.

To support TypeScript in your projects, you must update your project as follows.

Edit your {file}`package.json`:

```diff
"scripts": {
-    "lint": "./node_modules/eslint/bin/eslint.js --max-warnings=0 'src/**/*.{js,jsx}'",
-    "lint:fix": "./node_modules/eslint/bin/eslint.js --max-warnings=0 --fix 'src/**/*.{js,jsx}'",
-    "lint:ci": "./node_modules/eslint/bin/eslint.js --max-warnings=0 -f checkstyle 'src/**/*.{js,jsx}' > eslint.xml",
+    "lint": "./node_modules/eslint/bin/eslint.js --max-warnings=0 'src/**/*.{js,jsx,ts,tsx,json}'",
+    "lint:fix": "./node_modules/eslint/bin/eslint.js --fix 'src/**/*.{js,jsx,ts,tsx,json}'",
+    "lint:ci": "./node_modules/eslint/bin/eslint.js --max-warnings=0 -f checkstyle 'src/**/*.{js,jsx,ts,tsx,json}' > eslint.xml",
}
```

```diff
"devDependencies": {
+     "@plone/scripts": ^3.0.0,
+     "@typescript-eslint/eslint-plugin": "6.7.0",
+     "@typescript-eslint/parser": "6.7.0",
+     "stylelint-prettier": "1.1.2",
+     "ts-jest": "^26.4.2",
+     "ts-loader": "9.4.4",
+     "typescript": "5.2.2"
}
```

```{note}
After making this change, you might experience hoisting problems and some packages can't be found on start.
In that case, make sure you reset your `yarn.lock` by deleting it and start with a clean environment.
```

To use TypeScript in your projects, you'll need to introduce a TypeScript configuration file {file}`tsconfig.json`, and remove the existing file {file}`jsconfig.json`.
You can use the one provided by the generator as a template, or use your own:

```json
{
  "compilerOptions": {
    "target": "ESNext",
    "lib": ["DOM", "DOM.Iterable", "ESNext"],
    "module": "commonjs",
    "allowJs": true,
    "skipLibCheck": true,
    "esModuleInterop": true,
    "allowSyntheticDefaultImports": true,
    "strict": true,
    "forceConsistentCasingInFileNames": true,
    "moduleResolution": "Node",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "react-jsx",
    "paths": {},
    "baseUrl": "src"
  },
  "include": ["src"],
  "exclude": [
    "node_modules",
    "build",
    "public",
    "coverage",
    "src/**/*.test.{js,jsx,ts,tsx}",
    "src/**/*.spec.{js,jsx,ts,tsx}",
    "src/**/*.stories.{js,jsx,ts,tsx}"
  ]
}
```

If you use `mrs-developer` in your project, update the command in {file}`Makefile`:

```diff
--- a/Makefile
+++ b/Makefile
preinstall: ## Preinstall task, checks if missdev (mrs-developer) is present and runs it

 .PHONY: develop
 develop: ## Runs missdev in the local project (mrs.developer.json should be present)
-       npx -p mrs-developer missdev --config=jsconfig.json --output=addons --fetch-https
+       if [ -f $$(pwd)/jsconfig.json ]; then npx -p mrs-developer missdev --config=jsconfig.json --output=addons --fetch-https; fi
+       if [ ! -f $$(pwd)/jsconfig.json ]; then npx -p mrs-developer missdev --output=addons --fetch-https; fi
```

````{note}
After editing your {file}`Makefile`, run `mrs-developer` with the following command, so the configuration gets in the right place ({file}`tsconfig.json`).
```shell
make develop
```
````

### Upgrade ESlint and use `@babel/eslint-parser`

```{versionchanged} Volto 17.0.0-alpha.27
```

ESlint uses a library to parse the language under analysis.
The one used was long deprecated and didn't supported both TypeScript and JavaScript.
We upgraded the ESlint parser to use `@babel/eslint-parser`.
This means when you upgrade your project, some new violations may appear.
Once upgraded, run the linters again to make sure that your code is free of violations.

### `BlockChooser` component now uses `popperjs` internally

Technically not a breaking, the API nor the component contract has changed, but it's worth noting this change in here.

```{versionadded} Volto 17.0.0-alpha.1
The `BlockChooser` component now uses `popperjs` library to position itself in the screen.
It spawns at the end of the body instead of inner the block that called it.
This is better from the UI point of view, since any other element can take precedence in the CSS element flow, preventing the block chooser to get overlapped by anything else.
```

If you have customized the `BlockChooser` in any way could be that this now could interact with your customizations.

### Removed `hamburgers` library

The `hamburgers` library was removed from core Volto, replaced by a much more lightweight approach.
If your theme or add-ons relied on it, add it again as a dependency in them, or adopt the CSS part that you are using in them.

### Fixed i18n script by taking into account the real add-on order

By fixing this, we may break how the locales were applied, since the order will now be correct.
Please check the translations of your project and add-ons, and verify that the translations are still correct.
This could be especially true if you did translation overrides, two add-ons were using different translations for the same `msgid`, or there were conflicting `msgid`s in different add-ons.

### Use proper heading tag (depending on the headline) in default listing template

This change fixes a bug with the accessibility in listings.

### Use `apiExpanders` to improve performance

By default, Volto is now configured to use all possible `apiExpanders` in Plone RESTAPI in order to reduce the XHR requests to only one request.

If you want to retain the old behavior (and no use `apiExpanders` at all), you need to add this configuration to your project/add-on configuration that will remove all `apiExpanders`:

```js
config.settings.apiExpanders = [];
```

### Cypress upgraded to 13.1.0

As usual in a Volto major version release, Cypress has been upgraded to the latest version to date.
We are moving from Cypress 11 to Cypress 13.
There are no major changes to the way the tests are implemented and run.

However, it could be that your Cypress boilerplate must be updated in your projects and add-ons if you use `@testing-library/cypress` in your tests.
This is due to a change in how the default commands are now built internally and in `@testing-library/cypress`.

You need to move the import:

```js
import '@testing-library/cypress/add-commands';
```

from {file}`cypress/support/commands.js` to {file}`cypress/support/e2e.js`, in case you have it in there.

This is because the overrides that `@testing-library/cypress` introduce can be run only once.
Since there are some commands that can call exports in {file}`cypress/support/commands.js`, this import may be run more than once, and then it errors.
So you have to make sure that import is run only once while the tests are run.

Check the official [Cypress Migration Guide](https://docs.cypress.io/app/references/migration-guide) for more information.

### New Image component

```{versionadded} Volto 17.0.0-alpha.21
A new image component has been added to core to render optimized images.
It requires the latest version of `plone.restapi` (>=8.42.0) installed in the backend to work properly.
```

### Removed Teaser block utils

The `utils.js` file of the Teaser block was removed because it is no longer used.
You can consider removing it if you were shadowing it in your project.

(grid-block-migration-from-kitconcept-volto-blocks-grid-label)=

### Grid block migration from `@kitconcept/volto-blocks-grid`

```{versionadded} Volto 17.0.0-alpha.16
```

The grid block was added to Volto in version 17.0.0-alpha.16.
It is based on the `@kitconcept/volto-blocks-grid` add-on version 7.x.x.

If you previously used `@kitconcept/volto-blocks-grid` in your project based on a Volto version before 17.0.0-alpha.16, then your site will show two available block types both named `Grid`.
You need to disable one of them based on the following information.

The Volto core grid block uses the Volto default internal blocks-in-block architecture.
This differs from the grid block data structure in the add-on `@kitconcept/volto-blocks-grid`.
Because of this difference, they are not compatible, and a data migration is necessary from the add-on to the Volto grid block.
This migration is not yet available.

However, the Volto core grid block uses a different internal name, `gridBlock`, so both block types can coexist.
Nonetheless, it is recommended to enable only one grid block type for your users, and eventually use a single version to avoid unexpected behaviors and bugs.

You can disable the one you won't use with one of the following configuration settings.

```js
// This disables the `@kitconcept/volto-blocks-grid` grid block
config.blocks.blocksConfig.__grid.restricted = true;

// This disables the Volto core grid block
config.blocks.blocksConfig.gridBlock.restricted = true;
```

As long as you keep the add-on in place, your existing blocks will work as expected, even if you restrict the block.
We recommend that you disable the `@kitconcept/volto-blocks-grid` block and use the new Volto core grid block for new content.

```{seealso}
{doc}`../blocks/core/grid`
```

(volto-upgrade-guide-16.x.x)=

## Upgrading to Volto 16.x.x

### `volto-slate` is now in core

From Volto 16.0.0-alpha.15 onwards, `volto-slate` is integrated into Volto core and enabled as the default text block.
The previous text block `text` based on `draftJS` is now deprecated and is restricted (hidden) in Volto bootstrap.
This is a major change and should be planned in advance before you install 16.0.0-alpha.15 or later.

```{versionadded} Volto 16.0.0-alpha.15
`volto-slate` added to Volto core as the default text block.
```

```{deprecated} Volto 16.0.0-alpha.15
`text` text block based on `draftJS` is now deprecated and will be removed from core in Volto 18.
```

```{note}
Volto 16 is the version used in Plone 6.0.x.
Volto 16 has the [same maintenance and support schedule as Plone 6.0](https://plone.org/download/release-schedule).

Although `draftJS` text block deployments are now deprecated, they are supported in Volto 16, will be supported in Volto 17, but will be removed in Volto 18.
As such, you are strongly encouraged to migrate existing sites that use `draftJS` text blocks to `slate` text blocks.

See below for more information.
```

These are the possible scenarios:

- New projects
- Existing projects, already using `volto-slate` add-on
- Existing projects using core `draftJS`, opting to continue using `draftJS`
- Existing projects using core `draftJS`, opting to start using `slate` without migrating (possible, but not recommended)
- Existing projects using core `draftJS`, opting to migrate to `slate`

#### New projects

New projects are unaffected, since they will use `slate` as the default text block from the beginning.

#### Existing projects, already using `volto-slate` add-on

For projects already using `volto-slate`, take the following steps in your project configuration:

- Remove `volto-slate` add-on from your project build dependencies.
- Add these lines to the Jest configuration in your project's `package.json`:

```diff
--- a/package.json
+++ b/package.json
@@ -57,6 +57,7 @@
       "^.+\\.js(x)?$": "babel-jest",
       "^.+\\.css$": "jest-css-modules",
       "^.+\\.scss$": "jest-css-modules",
+      "^.+\\.less$": "jest-css-modules",
       "^.+\\.(png)$": "jest-file",
       "^.+\\.(jpg)$": "jest-file",
       "^.+\\.(svg)$": "./node_modules/@plone/volto/jest-svgsystem-transform.js"
@@ -67,6 +68,7 @@
     "moduleNameMapper": {
       "@plone/volto/babel": "<rootDir>/node_modules/@plone/volto/babel",
       "@plone/volto/(.*)$": "<rootDir>/node_modules/@plone/volto/src/$1",
+      "@plone/volto-slate": "<rootDir>/node_modules/@plone/volto/packages/volto-slate/src",
```

- If any of your code depends on `volto-slate` code, update your imports by adding the namespace `@plone/` to the original `volto-slate` import.

```diff
- import { DetachedTextBlockEditor } from 'volto-slate/blocks/Text/DetachedTextBlockEditor';
+ import { DetachedTextBlockEditor } from '@plone/volto-slate/blocks/Text/DetachedTextBlockEditor';
```

(existing-projects-using-core-draftjs-opting-to-migrate-to-slate)=

#### Existing projects using core `draftJS`, opting to continue using `draftJS`

You will have to configure your project to continue using `draftJS`, for example, in your `config.js` or in your add-on:

```js
import { WysiwygWidget } from '@plone/volto/components';

config.settings.defaultBlockType = 'text'
config.blocks.blocksConfig.table.restricted = false;
config.blocks.blocksConfig.slateTable.restricted = true;
config.widgets.widget.richtext = WysiwygWidget;
```

#### Existing projects using core `draftJS`, opting to start using `slate` without migrating (possible, but not recommended)

Still a valid option, especially if you don't have the budget for it, the old content based on the legacy `text` block will be still be functional.
New text blocks in new content will be created with the new `slate` text block.

It is recommended to go the extra mile and migrate the `text` blocks to `slate` blocks for maximum future compatibility.

#### Existing projects using core `draftJS`, opting to migrate to `slate`

Use the `blocks-conversion-tool`.
See https://github.com/plone/blocks-conversion-tool for more information.

### Deprecating Node.js 12

Since April 30, 2022, Node.js 12 is out of Long Term Support by the Node.js community.
Node.js 12 is deprecated in Volto 13.
Please update your projects to a Node.js LTS version, where either 14 or 16 is supported at the moment of this writing.
Version 16 is recommended.

### Upgraded to Razzle 4

```{versionadded} Volto 16.0.0-alpha.38
Volto has upgraded from Razzle 3 to Razzle 4.
You should perform these steps in case you are upgrading to this version or above.
```

#### Steps after upgrade

A few updates may be needed in existing projects:

1.  Add the `cache` directory to `.gitignore`.
2.  If `package.json` includes scripts that run `razzle test` with the `--env=jest-environment-jsdom-sixteen` option, update them to use `--env=jsdom` instead.
3.  Update the `jest` configuration in `package.json` to replace the `jest-css-modules` transform:

    ```diff
    "jest": {
      "transform": {
    -     "^.+\\.css$": "jest-css-modules",
    -     "^.+\\.scss$": "jest-css-modules"
      },
      "moduleNameMapper": {
    +     "\\.(css|less|scss|sass)$": "identity-obj-proxy"
      }
    }
    ```

4.  Add the option `--noninteractive` to the build script.

    ```diff
    -    "build": "razzle build",
    +    "build": "razzle build --noninteractive",
    ```

5.  If you use custom Razzle plugins, update them to use the new format with multiple functions.
    The old format still works, but is deprecated.

    ```{seealso}
    See https://razzlejs.org/docs/upgrade-guide#plugins
    ```

6.  If you have customized webpack loader configuration related to CSS, make sure it is updated to be compatible with PostCSS 8.
7.  It's recommended that you remove your existing `node_modules` and start clean.
8.  If the add-ons you are using are not yet updated to the latest `@plone/scripts`, it's also recommended that you force the version in your build, setting this in `package.json`:

    ```json
    "resolutions": {
      "**/@plone/scripts": "^2.0.0"
    }
    ```

#### Upgrade and update add-ons dependency on `@plone/scripts`

```{note}
This applies only to Volto add-ons.
```

Most probably you are using `@plone/scripts` in your add-on, since it's used in i18n messageid generation and has other add-on utilities.
When upgrading to Volto 16.0.0-alpha.38 or above, you should upgrade `@plone/scripts` to version 2.0.0 or above.
It's also recommended you move it from `dependencies` to `devDependencies`.

```diff
diff --git a/package.json b/package.json
--- a/package.json
+++ b/package.json
     }
   },
   "devDependencies": {
+    "@plone/scripts": "2.0.0",
     "release-it": "^14.14.2"
   },
-  "dependencies": {
-    "@plone/scripts": "*"
-  }
+  "dependencies": {}
 }
```

You should also do a final step, and change the `babel.config.js`, removing the preset from `razzle/babel` to `razzle`:

```diff
diff --git a/babel.config.js b/babel.config.js
index 2f4e1e8..51bd52b 100644
--- a/babel.config.js
+++ b/babel.config.js
@@ -1,6 +1,6 @@
 module.exports = function (api) {
   api.cache(true);
-  const presets = ['razzle/babel'];
+  const presets = ['razzle'];
   const plugins = [
     [
       'react-intl', // React Intl extractor, required for the whole i18n infrastructure to work
```

### Jest is downgraded from version 27 to 26

Razzle 4 internal API is only compatible with Jest up to version 26.

### Upgrade to use yarn 3

Volto was using the old, classic yarn (v1).
It has become quite obsolete and yarn has evolved a lot in recent years.
We updated Volto to be able to use it, however some changes have to be made in your project's configuration:

1.  Enable yarn 3 in your project, adding `.yarnrc.yml`:

    ```yaml
    defaultSemverRangePrefix: ""

    nodeLinker: node-modules
    ```

    Then, if you are using Node.js >=16.10 run:

    ```shell
    corepack enable
    yarn set version 3.2.3
    ```

    Corepack isn't included with Node.js in versions before 16.10.
    To address that, run:

    ```shell
    npm i -g corepack
    ```

    ```{important}
    It is highly recommended that you use the latest Node.js 16.
    ```

2.  Change your root project `Makefile` to include these commands:

    ```diff
    +.PHONY: install
    +install: ## Install the frontend
    +       @echo "Install frontend"
    +       $(MAKE) omelette
    +       $(MAKE) preinstall
    +       yarn install
    +
    +.PHONY: preinstall
    +preinstall: ## Preinstall task, checks if missdev (mrs-developer) is present and runs it
    +       if [ -f $$(pwd)/mrs.developer.json ]; then make develop; fi

    +
    +.PHONY: develop
    +develop: ## Runs missdev in the local project (mrs.developer.json should be present)
    +       npx -p mrs-developer missdev --config=jsconfig.json --output=addons --fetch-https
    +
    +.PHONY: omelette
    +omelette: ## Creates the omelette folder that contains a link to the installed version of Volto (a softlink pointing to node_modules/@plone/volto)
    +       if [ ! -d omelette ]; then ln -sf node_modules/@plone/volto omelette; fi
    +
    +.PHONY: patches
    +patches:
    +       /bin/bash patches/patchit.sh > /dev/null 2>&1 ||true
    ```

    You can copy the file over to your project if you have not made any amendment to it.

3.  Change your `package.json` scripts section:

    ```diff
      "version": "1.0.0",
      "scripts": {
        "start": "razzle start",
    -    "preinstall": "if [ -f $(pwd)/mrs.developer.json ]; then if [ -f $(pwd)/node_modules/.bin/missdev ]; then yarn develop; else yarn develop:npx; fi; fi",
    -    "omelette": "if [ ! -d omelette ]; then ln -sf node_modules/@plone/volto omelette; fi",
    -    "patches": "/bin/bash patches/patchit.sh > /dev/null 2>&1 ||true",
    -    "postinstall": "yarn omelette && yarn patches",
    +    "postinstall": "make omelette && make patches",
    -    "patches": "/bin/bash patches/patchit.sh > /dev/null 2>&1 ||true",
    ```

    Yarn 3 no longer supports inline bash scripts in the `scripts` section.
    It does not support the `preinstall` lifecycle state, so we cannot trigger things while we run `yarn install` or just `yarn`.
    As a result, we moved all the commands related to the `preinstall` actions into `Makefile`, then updated the calls in both files as shown above.

    ````{important}
    After making the changes in this step, we will have to modify our development workflow, especially if we use actions that happened during the `preinstall` state.
    The most relevant one is updating the code that is managed by `mrs-developer`.
    If you follow the code above, you'll need to call these `Makefile` commands before each `yarn install`.
    It's recommended to use the `make install` command instead of just `yarn` or `yarn install`.

    ```shell
    make install
    ```

    Remember to update your CI scripts accordingly.
    ````

4.  Yarn 3 does not allow the use of commands not declared as direct dependencies.
    In your project, you should add `razzle` and `@plone/scripts` as development dependencies:

    ```diff
    devDependencies: {
    +        "@plone/scripts": "^2.1.2",
    +        "razzle": "4.2.17",
    ```

5.  Replace your project `yarn.lock` with Volto's, then run `yarn` again.

### Removed `date-fns` from build

The `date-fns` library has been removed from Volto's dependencies.
It was in the build because `Cypress` depended on it.
After `Cypress` was upgraded, it no longer depends on `date-fns`.
If your project still depends on `date-fns`, add it as a dependency of your project.

````{warning}
The `date-fns` version present in the build was quite old (1.x.x series).
Beware when using an updated version (2.x.x), as it may contain some breaking changes.


```{seealso}
https://dockyard.com/blog/2020/02/14/you-probably-don-t-need-moment-js-anymore
```

If you need to format dates in Volto, it's recommended to use the `FormattedDate` component in Volto core.
It uses modern recommendations for date formatting on the web.
````

### Upgraded core to use Cypress 11

Cypress has overhauled their testing application, beginning with Cypress 10.
It now includes native support of Apple silicon chip computers.
This dramatically improved the launch and test times on those machines.
It also includes the new "component" testing feature that might be appealing in the near future.

The only drawback is that they also overhauled the configuration, forcing migration from old configuration based on JSON files to a better JavaScript-based one.
They also changed and renamed some options.
Luckily, Cypress provides both good reporting when an old configuration is in place, and an interactive migration wizard.

Core configuration has been updated to use Cypress 11.
You will need to update your Cypress configuration from versions older than Cypress 10 if you want to use core's Cypress 11.
If you have already updated your configuration to use Cypress 10 or later in a previous upgrade, your configuration might already work with Cypress 11.
It is possible that forcing your project to use older versions might still work with old configurations.

```{seealso}
See https://docs.cypress.io/app/references/migration-guide#Migrating-to-Cypress-100 for more information.
```

### The complete configuration registry is passed to the add-ons and the project configuration pipeline

The core in versions prior to Volto 16.0.0-alpha.22 passed a simplified version of the configuration registry—in fact, a plain object primitive—to the add-on list and project configuration pipeline.

From Volto 16.0.0-alpha.22 onwards, the full configuration registry is passed through the pipeline.
This allows you to have access to the advanced registry features, like the new component registry.
You may want to update your configuration in case you updated the primitive using basic object operators (spread, and others) in the configuration object itself.
For example, this will not work anymore:

```js
return {
  ...config,
  blocks: {
    ...config.blocks,
    blocksConfig: {
      ...config.blocks.blocksConfig,
      ...addonBlocks,
      listing: listing(config),
    },
  },
  views: {
    ...config.views,
    contentTypesViews: {
      ...config.views.contentTypesViews,
      Folder: NewsAndEvents,
    },
  },
};
```

Using the spread operator while you mutate the configuration object is not required.
You can mutate the object properties directly, like:

```js
const applyConfig = (config) => {
  config.blocks.blocksConfig.testBlock = testBlock;
  config.blocks.blocksConfig.listing = listing(config);
  config.views.contentTypesViews.Folder = NewsAndEvents;

  return config;
};
```

The other rules apply, so make sure you return the `config` object after mutating it.

### Refactor the component registry API in the configuration registry

After a period of testing, this experimental feature has been refactored to adequate existing requirements.

#### Renamed `registry.resolve` to `registry.getComponent`

```diff
- registry.resolve(componentName)?.component;
+ registry.getComponent(componentName)?.component;
```

#### `registry.getComponent` signature changes

It maintains signature compatibility with `registry.resolve`, but introduces new arguments for greater flexibility.

See documentation for more information.

````{versionchanged} Volto 16.0.0-alpha.23
The `component` argument changed in 16.0.0-alpha.23.
The `component` key has been flattened for simplification and now it's mapped directly to the `component` argument of `registerComponent`:

```js
config.registerComponent({
    name: 'Teaser',
    component: MyTeaserDefaultComponent,
  });
```
````

### Main workflow change menu changed from Pastanaga UI simplification to Classic UI Plone implementation

Pastanaga UI envisioned a simplification of the classic Plone workflow change dropdown.
The transition names were too cryptic, and it was difficult to infer the destination state from them.
This simplification was meant to show the destination state as a transition name, simplifying the user experience.

This vision was partially implemented in Volto, bypassing the information coming from Plone, waiting for the next step: introduce this vision in Plone core (thus, change the workflow definitions) including this simplified mode, but maintaining the complete mode with the full transition names.

Since this never happened, we are going back to the Classic UI mode, so the dropdown will show the transition names.
When the simplified vision is implemented, we will revisit it.

#### Move Layout constants to `config.views.layoutViewsNamesMapping`.

The `constants` layout module was removed in favor of an object in the configuration registry, `config.views.layoutViewsNamesMapping`.

If you added or modified the Plone layout views literal mapping, you should now use this setting, and you can remove the module shadowing customization.

You can now add an i18n `id` for any layout that you create as well, since the `Display` component is now i18n aware.

This is the structure of `config.views.layoutViewsNamesMapping`:

```js
export const layoutViewsNamesMapping = {
  album_view: 'Album view',
  event_listing: 'Event listing',
  full_view: 'All content',
  listing_view: 'Listing view',
  summary_view: 'Summary view',
  tabular_view: 'Tabular view',
  layout_view: 'Mosaic layout',
  document_view: 'Document view',
  folder_listing: 'Folder listing',
  newsitem_view: 'News item view',
  link_redirect_view: 'Link redirect view',
  file_view: 'File view',
  image_view: 'Image view',
  event_view: 'Event view',
  view: 'Default view',
};
```

The keys are the name of the Plone layout, and the values are the i18n `id` (English as default message).

Then you can add the i18n message in your project's `src/config.js` or your add-on's `src/index.js`:

```js
import { defineMessages } from 'react-intl';
defineMessages({
  album_view: {
    id: 'Album view',
    defaultMessage: 'Album view',
  },
})
```

### `react-window` is no longer a Volto dependency

Volto used this library to generate dynamic "windowed/virtualized" select widget options.
It moved to use `react-virtualized` instead of `react-window` because it provides a broader feature set that Volto requires.
If you were using it in your project, you will need to include it as a direct dependency from now on.

### Change the way the style wrapper is enabled and how to add the `styles` field

During the alpha stage, we received feedback and determined that it's too difficult to deal with a separate way to define (and extend) the styles schema.
We decided it is best to deal with it as any other schema field and enhance it via schema enhancers.
This improves the developer experience, especially when dealing with variations that can provide their own styles and other schema fields.

```{deprecated} Volto 16.0.0-alpha.46
The options `enableStyling` and `stylesSchema` no longer work.
You need to provide them using your own block schema.
If you are extending an existing one, you should add it as a normal `schemaEnhancer` modification.
```

```{seealso}
See https://6.docs.plone.org/volto/blocks/block-style-wrapper.html for more documentation.
```

### Sentry integration moved from Volto core to add-on

The Sentry integration was implemented in Volto core at a time when Volto did not provide a good add-on story.
Since then, the add-on story has improved.
It now makes sense to extract this feature into its own add-on.
Integrate Sentry in your app with [`@plone-collective/volto-sentry`](https://www.npmjs.com/package/@plone-collective/volto-sentry).

```{versionchanged} Volto 16.0.0.alpha.45
```

### Upgrade `husky` to latest version

In case you use `husky` in your projects (like Volto does), you must adapt to the new way that `husky` defines {term}`hooks`.

You will have to add a script in your `package.json` file called `prepare`:

```diff
     "build": "razzle build --noninteractive",
+    "prepare": "husky install",
     "test": "razzle test --maxWorkers=50%",
```

After executing it, `husky` will install itself in the `.husky` folder of your project.
Then you need to create the default hook scripts in `.husky` that you want to execute.
You can copy over the Volto ones (take a look in Volto's `.husky` folder).

### Better defaults handling

````{versionadded} Volto 16.0.0-alpha.51
Prior to this version, we handled default values in schemas for blocks settings in a faulty and buggy manner.
The state inferred was not deterministic and depended on the fields with defaults present.

To correct this and allow Volto to handle defaults in a correct way, we have to pass down an additional prop to the `BlockDataForm` whenever we use it in our custom or add-on code, as in the following example.

```{code-block} jsx
:linenos:
:emphasize-lines: 10

  <BlockDataForm
    schema={schema}
    title={schema.title}
    onChangeField={(id, value) => {
      this.props.onChangeBlock(this.props.block, {
        ...this.props.data,
        [id]: value,
      });
    }}
    onChangeBlock={onChangeBlock}
    formData={this.props.data}
    block={block}
  />
```
````


(volto-upgrade-guide-15.x.x)=

## Upgrading to Volto 15.x.x

### Updated react-cookie library

This fixes a use case where cookies could potentially be messed up if your site is under heavy load.
The old `react-cookie` library was not able to handle correctly the {term}`SSR` part, specially the one that
is shared in "Nobody's land" (not SSR, not under the React tree, actions, {term}`Redux middleware`).
Upgrading to the latest version of the `react-cookie` suite (`react-cookie`, `universal-cookie-express` and `universal-cookie`) will fix it.

You have to take action only in case you did some development involving cookies. The `react-cookie`
library has been updated to the latest version and its companion libraries
(`universal-cookie-express` and `universal-cookie`), and the API changed over the years. Please look into the documentation of these packages to get a grasp on the changes:

https://www.npmjs.com/package/react-cookie

https://www.npmjs.com/package/universal-cookie-express

https://www.npmjs.com/package/universal-cookie

### Update your Rich Text Editor configuration

DraftJS libraries are now lazy-loaded, and some changes have been introduced in the way that the rich text editor is bootstrapped. In case you have extended the rich text editor configuration in your projects you have to update your `src/config.js`:

The old way:

```js
export default function applyConfig(config) {
  config.settings = {
    ...config.settings,
    listBlockTypes = [
      ...config.settings.listBlockTypes,
      'my-list-item',
    ]
  }
  return config;
}

```

The new way:

```js
export default function applyConfig(config) {
  const { richtextEditorSettings } = config.settings;
  config.settings.richtextEditorSettings = (props) => {
    const result = richtextEditorSettings(props);
    result.listBlockTypes = [...result.listBlockTypes, 'my-list-item']
    return result;
  }
  return config;
}
```

### Language Switcher no longer takes care of the sync of the language

This responsibility has been transferred in full to the API {term}`Redux middleware`, if you have shadowed either `LanguageSwitcher` or `MultilingualRedirector` (during the alpha phase) components, please update them.
Not doing so won't break your project, but they won't get the latest features and bug fixes, and probably will update the language cookie twice.

### LinkView component markup change

The `LinkView` component with the literal `The link address is: <the link>` is now wrapped in a `<p>` block instead of a `<span>` block.
Please check if you have a CSS bound to that node and adjust accordingly.

### Rename core-sandbox fixture to coresandbox

Only applying to Volto core development, for the sake of consistency with the other fixtures, `core-sandbox` fixture it's been renamed to `coresandbox` in all scripts and related file paths and filenames.

### Extend the original intent and rename `RAZZLE_TESTING_ADDONS` to `ADDONS`

Originally the `RAZZLE_TESTING_ADDONS` environment variable was an escape hatch to load some components and configurations not present in vanilla Volto.
One could enable them at will.
Initially thought as fixtures for acceptance tests, the original intent has been repurposed and extended to just `ADDONS`.
One could extend the `ADDONS` list configuration via this environment variable.

It works for published packages, such as those add-ons that live in the `packages` folder locally to your project.
This is similar to the testing add-ons from vanilla Volto.

### Remove and deprecate `lang` cookie

Initially, Volto used a `lang` named cookie to keep track of the current language. However, Plone was using a cookie named `I18N_LANGUAGE` for the same purpose, we updated Volto to use both at some point. We decided to deprecate the `lang` one in favor of the used in Plone core. If someone relied on this cookie for some reason or feature, should change to use `I18N_LANGUAGE` instead.

### Use `@root` alias instead of `~`

A new `@root` alias has been set up to replace the `~` alias.
Support for the `~` alias is still in place, but we now mark it as deprecated.
The use of `~` will be removed in Volto 16.

```{deprecated} Volto 15.0
```

## Upgrading to Volto 14.x.x

### Revisited, rethought and refactored seamless mode

Seamless mode was released as experimental in Volto 13. However, after a period of testing some issues were detected so the feature has been rethought and refactored.

If you want to take full advantage of seamless mode you should upgrade your backend to the latest `plone.restapi` (8.12.1 or greater) and `plone.rest` (2.0.0a1 or greater) versions.

If you were already using Seamless mode in your deployments, you should update them as explained in the deployment documentation (link just below).

```{warning}
The proxy in development mode will only work using the new traversal `++api++`. You need to upgrade your development environment to include the requirements explained above.
```

Read the full documentation about Seamless mode: {doc}`../deploying/seamless-mode`.

### Update i18n configuration for projects and add-ons

The i18n script and infrastructure have been moved to their own package since we needed them
to be independent of Volto itself.
This was necessary for being able to use them from the
add-ons without having to install the whole Volto package (which is not possible).

`@plone/scripts` package is the placeholder of the script, which has also been improved
alongside the infrastructure (Babel config) for it to run.

**Steps for migration**:

#### Projects

In a project's `package.json` replace the `scripts` `i18n` line with this one:

```diff
   "scripts": {
-    "i18n": "NODE_ENV=production node src/i18n.js"
+    "i18n": "rm -rf build/messages && NODE_ENV=production i18n"
+  },
```

#### Add-ons

If you are an add-on maintainer, remove the `src/i18n.js` script, since it's useless.
Within the `scripts` section of `package.json` apply the following change:

```diff
   "scripts": {
-    "i18n": "NODE_ENV=production node node_modules/@plone/volto/src/i18n.js",
+    "i18n": "rm -rf build/messages && NODE_ENV=production i18n --addon",
```


afterwards add this to the `dependencies` list:

```diff
+  "dependencies": {
+    "@plone/scripts": "*"
   }
```

Apply the following diff to your add-on's `babel.config.js`:

```diff
-module.exports = require('@plone/volto/babel');
+module.exports = function (api) {
+  api.cache(true);
+  const presets = ['razzle/babel'];
+  const plugins = [
+    [
+      'react-intl', // React Intl extractor, required for the whole i18n infrastructure to work
+      {
+        messagesDir: './build/messages/',
+      },
+    ],
+  ];
+
+  return {
+    plugins,
+    presets,
+  };
+};
```

```{note}
For convenience the `i18n` script is now an executable in the Node.js environment.
```

### Removal of the old configuration system based on imports

As announced in the deprecation notice in Volto 12 release, from Volto 14 onwards, the old
configuration system based on imports will stop working. Migrate your Volto configuration
for your projects before upgrading to Volto 14.

More information: :ref:`frontend-upgrade-guide-volto-configuration-registry-label`.

### Content locking

Not really a breaking change, but it's worth noting it. By default, Volto 14 comes with
{doc}`../configuration/locking` enabled, if the backend supports it. Thus:

- Upgrade Plone RestAPI
  - `plone.restapi`>=`8.9.0` (Plone 5+)
  - `plone.restapi`>=`7.4.0` (Plone 4)
- Update `plone:CORSPolicy` to include `Lock-Token` within `allow_headers`:

```xml
  <plone:CORSPolicy
    allow_origin="http://localhost:3000,http://127.0.0.1:3000"
    allow_methods="DELETE,GET,OPTIONS,PATCH,POST,PUT"
    allow_credentials="true"
    expose_headers="Content-Length,X-My-Header"
    allow_headers="Accept,Authorization,Content-Type,X-Custom-Header,Origin,Lock-Token"
    max_age="3600"
    />
```

### Blocks chooser now uses the title instead of the id of the block as translation source

The `BlockChooser` component now uses the `title` of the block as source for translating
the block title. Before, it took the `id` of the block, which is utterly wrong and misleading. There is a chance that this change will trigger untranslated blocks titles in your projects and add-ons.

### Variation field now uses the title instead of the id of the variation as translation source

Following the same convention as the above change, `Variation` field coming from the block enhancers now uses the `title` of the block as source for translating
the variation title. Before, it took the `id` of the block, which as stated before, is wrong and misleading. There is a chance that  this change will trigger untranslated variation titles in your projects and add-ons.

### Listing block no longer retrieve fullobjects by default

The query used by the listing block always used the `fullobjects` flag, which fully serialized (and thus, wake from the db) the resultant response items. This was causing performance issues. From Volto 14, the results will get the normal catalog query metadata results. You'll need to adapt your code to get the appropriate data if required and/or use the metadata counterparts. If your custom code depends on this behavior and you don't have time to adapt now, there's a scape hatch: set an additional `fullobjects` key to `true` per variation in the variation of the listing block config object:

```js
    variations: [
      {
        id: 'default',
        isDefault: true,
        title: 'Default',
        template: DefaultListingBlockTemplate,
        fullobjects: true
      },
    ]
```

```{note}
This feature needs at least `plone.restapi >= 8.13.0` and `plone.volto 3.1a4`. You need to update the catalog from your existing objects in your database, if you have already a production site in place, in order to have the new metadata filled in the catalog.
```

### New mobile navigation menu

The mobile navigation menu has been improved using a customizable `CSSTransition` group animation. It is a breaking change since this change introduces new classes and HTML to accomplish it. A new `NavItems` helper (presentational) component has been introduced as well. However, the API of the component hasn't changed so your customizations/shadowed components (if any) are safe. If you want to use the new stock menu and interaction, and you have customizations/shadowed components, you need to update them using the stock one.

### Adjusted main Logo component styling

In order to match the Plone logo and in lieu to use a better generic icon starting point, the `Logo.jsx` component and `.logo-nav-wrapper` styling have been adjusted. The logo is not constrained by default to `64px` and the wrapper now centers vertically. Please check that your project logo placeholder is still in good shape after upgrade.

### Move `theme.js` import to top of the client code

This is not a strict breaking change, but it's worth mentioning it as it might be important to keep in mind, especially if you are using inline CSS imports in your code, it might change your CSS cascade apply order. However, if you use the theme approach adding `custom.overrides`/`custom.less` files, you are good to go since they are applied in the same batch.

### `getVocabulary` action changed its signature

The `getVocabulary` action has changed API. Before, it used separate positional arguments, but now it uses named arguments by passing a single object as the argument.  You'll have to adjust any call you do if you are using this action in custom code to the new API.

## Upgrading to Volto 13.x.x

### Deprecating Node.js 10

Since April 30th, 2021 Node.js 10 is out of Long Term Support by the Node.js community, so
we are deprecating it in Volto 13. Please update your projects to a Node.js LTS version
(12 or 14 at the moment of this writing).

### Seamless mode is the default in development mode

Not really a breaking change, but it's worth noting it. By default, Volto 13 in
development mode uses the internal proxy in seamless mode otherwise configured
differently. To learn more about the seamless mode read: {doc}`../deploying/seamless-mode`
and {doc}`../configuration/zero-config-builds`.

### Refactored Listing block using schemas and ObjectWidget

The Listing block has been heavily refactored using schema forms and `BlockDataForm`
as well as the other new internal artifacts to leverage blocks variations and extensions at the same time
simplifying it.

Furthermore, the "More..." link it's now opt-in, instead of always-in. If your
projects rely on it, you should set the block setting
`config.blocks.blocksConfig.listing.showLinkMore` to `true`.

The advantage of this is that now you can use the `QuerystringWidget` with schema based
data forms in a reusable way in your custom blocks. See the Listing block code for
further references.

#### Migrate your existing listing blocks

**(Updated: 2021/06/12)** If you have an existing Volto installation and you are using
listing blocks, you must run an upgrade step in order to match the new listing
internals. You can find this upgrade step in the `plone.volto` package. You can run
the step from there if you have installed `plone.volto` in your project, it's named
`Migrate listing blocks from Volto 12 to Volto 13`. You can find it in the `Add-ons`
control panel. Alternatively, you can transfer it to your own integration packages and
run it from there.

https://github.com/plone/plone.volto/blob/6f5382c74f668935527e962490b81cb72bf3bc94/src/kitconcept/volto/upgrades.py#L6-L54

```python
def from12to13_migrate_listings(context):
    def migrate_listing(originBlocks):
        blocks = deepcopy(originBlocks)
        for blockid in blocks:
            block = blocks[blockid]
            if block["@type"] == "listing":
                if block.get("template", False) and not block.get("variation", False):
                    block["variation"] = block["template"]
                    del block["template"]
                if block.get("template", False) and block.get("variation", False):
                    del block["template"]

                # Migrate to internal structure
                if not block.get("querystring", False):
                    # Creates if it is not created
                    block["querystring"] = {}
                if block.get("query", False) or block.get("query") == []:
                    block["querystring"]["query"] = block["query"]
                    del block["query"]
                if block.get("sort_on", False):
                    block["querystring"]["sort_on"] = block["sort_on"]
                    del block["sort_on"]
                if block.get("sort_order", False):
                    block["querystring"]["sort_order"] = block["sort_order"]
                    if isinstance(block["sort_order"], bool):
                        block["querystring"]["sort_order"] = (
                            "descending" if block["sort_order"] else "ascending"
                        )
                    else:
                        block["querystring"]["sort_order"] = block["sort_order"]
                    block["querystring"]["sort_order_boolean"] = (
                        True
                        if block["sort_order"] == "descending" or block["sort_order"]
                        else False
                    )
                    del block["sort_order"]
                if block.get("limit", False):
                    block["querystring"]["limit"] = block["limit"]
                    del block["limit"]
                if block.get("batch_size", False):
                    block["querystring"]["batch_size"] = block["batch_size"]
                    del block["batch_size"]
                if block.get("depth", False):
                    block["querystring"]["depth"] = block["depth"]
                    del block["depth"]

                # batch_size to b_size, idempotent
                if block["querystring"].get("batch_size", False):
                    block["querystring"]["b_size"] = block["querystring"]["batch_size"]
                    del block["querystring"]["batch_size"]

                print(f"Migrated listing in {obj.absolute_url()}")

        return blocks

    pc = api.portal.get_tool("portal_catalog")
    for brain in pc.unrestrictedSearchResults(object_provides=IBlocks.__identifier__):
        obj = brain.getObject()
        obj.blocks = migrate_listing(obj.blocks)
```

If you have trouble configuring the upgrade step in your own package, you can take a
look and configure it as in `plone.volto` as shown in this PR:
https://github.com/kitconcept/kitconcept.volto/pull/29

```{note}
When an official integration package exists, these upgrade steps in the backend
will be provided in there.
```

#### Update your custom variations (templates) in your project listing blocks

In the case that you have custom templates for your listing blocks in your projects, it's required that you update the definitions to match the new core variations syntax.

Going from this:

```js
config.blocks.blocksConfig.listing.templates = {
  ...config.blocks.blocksConfig.listing.templates,
  mycustomvariationid: {
    label: 'My custom listing variation',
    template: MyCustomListingBlockTemplate,
  }
}
```

To this:

```js
  config.blocks.blocksConfig.listing.variations = [
    ...config.blocks.blocksConfig.listing.variations,
    {
      id: 'mycustomvariationid',
      isDefault: false,
      title: 'My custom listing variation',
      template: MyCustomListingBlockTemplate,
    }
  ]
```

### Control panel icons are now SVG based instead of font based

It was long due, the control panel overview route `/controlpanel` is now using SVG icons
from the Pastanaga icon set, instead of the deprecated font ones. If you have customized
or created a control panel and you are using it in Volto, you should update it and use
the config registry setting: `controlPanelsIcons` and add the name of your control panel and the related SVG like:

```js
import myfancyiconSVG from '@plone/volto/icons/myfancyicon.svg';
import config from '@plone/volto/registry'

config.settings.controlPanelsIcons.mynewcontrolpanelid = myfancyiconSVG;
```

### Login form UI and accessibility updated

Not really a breaking change, but it's worth to note that we changed the look and feel of
the login form and improved its usability and accessibility. Another move towards the new
Quanta look and feel.

### Changes in the Table block feature set and messages

The "inverted" option in Table Block was removed since it was useless with the current
CSS set. Better naming of options and labels in table block (English). Updating the i18n
messages for the used translations is advisable, but not required.

## Upgrading to Volto 12.x.x


(frontend-upgrade-guide-volto-configuration-registry-label)=

### Volto configuration registry

The configuration object in Volto is located in the `~/config` module and uses it as
container of Volto's config taking advantage of the ES6 module system. So we "import"
the config every time we need it, then the exported config data in that module
"magically" is there whenever we want to access to it.

It's been a while since we were experiencing undesired side effects from "circular import
dependency" problems in Volto, due to the very nature of the solution (importing the
`~/config`). Although they aren't very noticeable, they are there, waiting to bite
us. In fact, circular dependencies are common in Node.js world, and the very nature of
how it works make them "workable" thanks to the Node.js own import resolution algorithm.
So the "build" always works, although we have the circular dependencies, but that leads to weird problems
like (just to mention one of them) the {term}`hot module replacement` (HMR) not working properly.

That's why in this version we are introducing the new Volto's Configuration Registry.
It's a centralized singleton that is populated from the core config module and can be
modified by the add-ons and the project itself. The code, instead of using imports to get
it, imports the singleton and then access the proper registry key inside it (`settings`,
`blocks`, `views`, etc...)

### Changes in your code (and local customizations)

This was the old way:
```js
import { settings } from '~/config'
...

console.log(settings.apiPath)
...
```

and this is the new way:

```js
import config from '@plone/volto/registry'
...

console.log(config.settings.apiPath)
...
```

```{important}
The old way of using the import to get Volto's configuration will still be working as
long as you support it in your project `src/config` but it will be deprecated and
will stop working from *Volto 14* onwards.

It is *highly* advisable that you use the new configuration registry right away. Your
custom code (and Volto customizations using the shadowing engine) has to adapt to the
new way of reading the config from the new Volto's Configuration. However, it won't be
mandatory until Volto 14, leaving the community time to adapt their code and projects.
```

````{tip}
If you are an add-on maintainer, and you migrate your add-on to be Volto 12 compatible,
it's recommended that you add it as `peerDependencies` for Volto 12.

```json
  "peerDependencies": {
    "@plone/volto": ">=12.0.0"
  }
```
````

#### Changes in your project's `routes` module

```diff
--- a/src/routes.js
+++ b/src/routes.js
@@ -5,7 +5,7 @@

 import { App } from '@plone/volto/components';
 import { defaultRoutes } from '@plone/volto/routes';
-import { addonRoutes } from '~/config';
+import config from '@plone/volto/registry';

 /**
  * Routes array.
@@ -18,7 +18,7 @@ const routes = [
     component: App, // Change this if you want a different component
     routes: [
       // Add your routes here
-      ...(addonRoutes || []),
+      ...(config.addonRoutes || []),
       ...defaultRoutes,
     ],
   },
```

#### Changes in your project's `config` module

Remove the imports and the exports in your `src/config.js`:

```diff
--- a/src/config.js
+++ b/src/config.js
@@ -12,30 +12,11 @@
  * }
  */

-import {
-  settings as defaultSettings,
-  views as defaultViews,
-  widgets as defaultWidgets,
-  blocks as defaultBlocks,
-  addonReducers as defaultAddonReducers,
-  addonRoutes as defaultAddonRoutes,
-} from '@plone/volto/config';
+import '@plone/volto/config';

-export const settings = {
-  ...defaultSettings,
-};
-
-export const views = {
-  ...defaultViews,
-};
-
-export const widgets = {
-  ...defaultWidgets,
-};
-
-export const blocks = {
-  ...defaultBlocks,
-};
-
-export const addonRoutes = [...defaultAddonRoutes];
-export const addonReducers = { ...defaultAddonReducers };
```

notice from the diff, that you must add this import *AFTER* all your imports:

```js
// All your imports required for the config here BEFORE this line
import '@plone/volto/config';
```

Then add this function as default export at the end of your `src/config.js` module:

```js
export default function applyConfig(config) {
  // Add here your project config
  return config;
}
```

It has the same signature, and it's used like the `applyConfig()` function in `index.js`
module add-ons. You should place your project's configuration here and mutate the config
like you would do it in add-ons.

Let's show it in an example. Let's say you have this config in your project's `src/config` module:

```js
export const settings = {
  ...defaultSettings,
  navDepth: 3,
};
```

then you'll add the `applyConfig()` function as default export and copy that settings key in it:

```js
export default function applyConfig(config) {
  config.settings = {
    ...config.settings,
    navDepth: 3,
  };
  return config;
}
```

```{warning}
The add-ons you might be using might need to migrate to use the new
configuration registry too. Make sure all of them are already migrated to Volto 12.

```{tip}
Although this might be daunting, the migration is quite straightforward, and the refactoring
of the required code can be undergone through a series of "search and replace" in your IDE of choice.
```

#### Changes in your project's `package.json`

You need to update the `setupFiles` key of your `jest` configuration:

```diff
     "setupFiles": [
-      "@plone/volto/test-setup.js"
+      "@plone/volto/test-setup-globals.js",
+      "@plone/volto/test-setup-config.js"
     ],
```

#### Changes in snapshots tests in your project

Please note that your tests' snapshots will also change because of the new testing mocks
(in widgets, blocks and in views). You should review them, make sure that the mocks are
there instead of the real mocked components and accept them.

### Alternative - both configurations coexisting

```{warning}
This configuration is *not recommended* and might lead to inconsistencies and has been tested
only partially and can you can find unseen problems. This method is only a workaround in case the
add-ons you are using are not yet migrated, or you can't migrate your code. And in
any case, as stated above, it will be deprecated and will stop working in Volto 14.
```

Make the following changes to your `src/config.js`, first remove the main imports, and add
the import to the new config registry:

```diff
-import {
-  settings as defaultSettings,
-  views as defaultViews,
-  widgets as defaultWidgets,
-  blocks as defaultBlocks,
-  addonReducers as defaultAddonReducers,
-  addonRoutes as defaultAddonRoutes,
-} from '@plone/volto/config';
+import ConfigRegistry from '@plone/volto/registry';
```

then *after the last existing import* in your existing `src/config.js` add:

```js
import * as voltoDefaultConfig from '@plone/volto/config';
```

Remove all the default exports, but save your config for later use:

```diff
-export const settings = {
-  ...defaultSettings,
-};
-
-export const views = {
-  ...defaultViews,
-};
-
-export const widgets = {
-  ...defaultWidgets,
-};
-
-export const blocks = {
-  ...defaultBlocks,
-};
-
-export const addonRoutes = [...defaultAddonRoutes];
-export const addonReducers = { ...defaultAddonReducers };
```

showing in the diff the default ones, you should have your configuration inside those, like:

```js
export const settings = {
  ...defaultSettings,
  navDepth: 3,
};
```

At the end of your `src/config.js`:

```diff
+const localconfig = {
+  ...voltoDefaultConfig,
+};
+
+const applyLocalConfig = applyConfig(localconfig);
+
+ConfigRegistry.settings = applyLocalConfig.settings;
+ConfigRegistry.blocks = applyLocalConfig.blocks;
+ConfigRegistry.views = applyLocalConfig.views;
+ConfigRegistry.widgets = applyLocalConfig.widgets;
+ConfigRegistry.addonRoutes = applyLocalConfig.addonRoutes;
+ConfigRegistry.addonReducers = applyLocalConfig.addonReducers;
+
+export const settings = applyLocalConfig.settings;
+export const blocks = applyLocalConfig.blocks;
+export const views = applyLocalConfig.views;
+export const widgets = applyLocalConfig.widgets;
+export const addonRoutes = applyLocalConfig.addonRoutes;
+export const addonReducers = applyLocalConfig.addonReducers;
```

Migrate your config to the new config registry style, **but not** as a default export, at
the end of `src/config.js`:

```diff
+function applyConfig(config) {
+  config.settings = {
+    ...config.settings,
+    navDepth: 3,
+  };
```

```{note}
Although you can keep both ways of using Volto's config it is
recommended you use the new registry based configuration as soon as possible, as we
discourage you to continue using the old way.
```

## Upgrading to Volto 11.x.x

### AlignBlock component new placement and import path

Due to problems with circular dependencies, the `AlignBlock` was moved to helpers and used from there.
Unfortunately, it was proven to be worse overall. We moved it (with a known workaround) to its rightful place again.

If your code is importing it from helpers, you should update it to the new path:

```diff
- import { AlignBlock } from '@plone/volto/helpers';
+ import AlignBlock from '@plone/volto/components/manage/Sidebar/AlignBlock';
```

### id is removed from FormFieldWrapper

We have removed the id from the FormFieldWrapper because it coincides with the label id if we don't provide the fieldset.

If you have cypress tests which depends on this id then just remove the id from the test and if the test fails then just add `.react-select-container` instead of your id. See https://github.com/plone/volto/pull/2102 for more details.

### New Default Listing Template

```{note}
If you have customized the default listing template this change possibly does not have an effect on your project.
```

The default Template for the Listing Block now no longer contains an image. The old default Template has been renamed to "Summary". This will lead to every Listing Block in your Project that uses the default Template to now use the new default Template, and thus, no longer showing the image.

To resolve this you can change the template of the affected Listing Blocks either manually or by writing a backend script for that.

## Upgrading to Volto 10.x.x

### Remove the Razzle plugins patch

```{warning}
If you haven't upgraded your project to Volto 9.x.x and followed the upgrade guide
instructions, you are set, and you do not need to do anything.

In order to have support for Razzle plugins as local modules we introduced a patch in
9.0.0 that addressed the lack of support in Razzle 3.3.7 . Unfortunately, not only did that
introduced more headaches than benefits, but inadvertently we introduced a bug on the
patch. We've found a workaround to still support plugins as local modules without
patching Razzle, however that forces you to delete the patch introduced in your projects
if you followed the 9.x.x upgrade guide steps.
```

### getContent changes

The content is no longer fetched from Volto with the `fullobjects` flag in the
request. If your code relied on children being fully serialized with their
parent, you should refactor it. Alternatively, you can set
`settings.bbb_getContentFetchesFullobjects` to `true` to get the old behavior.

### `@testing-library/react` upgrade notice

`@testing-library/react` has been upgraded too, and it comes with some internal API
changes too, so if you make heavy use of it in your tests, you might need to update your
testing code to adapt to the changes. Please refer to the `@testing-library/react` documentation for further information if needed.

## Upgrading to Volto 9.x.x

### Internal upgrade to use Razzle 3.3.7

```{note}
If you haven't customized your `razzle.config.js` in your project, or have any
custom plugin in place, you don't have to do anything.
```

Razzle is the isometric build system for both the server and the client parts on top
of which Volto is built. Recently, it has been under heavy development and some new
exciting features have been added to it. The Razzle configuration is now more flexible
and extensible than ever.

This change *might* be breaking for you if you customized the `razzle.config.js` heavily
in your projects. Since the new version adds a new way to extend Razzle configuration,
you should adapt your extensions to the new way of doing it. See the documentation for
more information: https://razzlejs.org/docs/customization#extending-webpack

It also unifies the way things are extended in Razzle plugins as well, so if you are
using any official or third party Razzle plugins you should upgrade them to the latest
version. If you have developed your own Razzle plugin, you should adapt its signature as
well. See the documentation for more information:
https://razzlejs.org/docs/customization#plugins

Razzle 3.3 also has some new *experimental* features, that will be default in the
upcoming Razzle 4, such as the new *React Fast Refresh* feature, which fixes the
annoying breaking of the router after any live refresh.

See the documentation of Razzle for more information: https://razzlejs.org/

#### Changes involved

We need to patch an internal Razzle utility in order to allow the use of non-released
Razzle plugins. This feature will be in Razzle 4, unfortunately at this point the
development of the Razzle 3 branch is freezed already, so we need to amend the original
using the patch. The patch will be obsolete and no longer required once we move to
Razzle 4 (see https://github.com/jaredpalmer/razzle/pull/1467).

```{note}
Since Volto 9.2.0 the next step IS NOT required anymore.
```

~~Copy (and overwrite) the `patches` folder into your local project
or, if you want to be more accurate,
just copy `patches/razzle-plugins.patch` file and overwrite `patches/patchit.sh` file.~~

### Babel config housekeeping

Historically, Volto was using "stage-0" TC-39 proposals. The configuration was starting
to show its age, since Babel 7 decided to stop maintaining the presets for stages, we
moved to use a static configuration instead of a managed one. That lead to a "living on
the edge" situation since we supported proposals that didn't make the cut. For more
information about the TC39 approval process read (https://tc39.es/process-document/)

We decided to put a bit of order to the chaos and declare that Volto will support only
stage-4 approved proposals. They are supported by `@babel/preset-env` out of the box and
provide a good sensible default baseline for Volto.

Proposal deprecations:

- @babel/plugin-proposal-decorators
- @babel/plugin-proposal-function-bind
- @babel/plugin-proposal-do-expressions
- @babel/plugin-proposal-logical-assignment-operators
- @babel/plugin-proposal-pipeline-operator
- @babel/plugin-proposal-function-sent

In fact, Volto core only used the first one (decorators) and we made the move to not use
them anymore a long time ago. However, if you were using some of the other presets, your code will stop
compiling. Migrate your code or if you want to use the proposal anyways, you'll need to
provide the configuration to your own project (babel.config.js) in your project root
folder.

You might still be using the old-style connecting of your components to the {term}`Redux` store using
`@connect` decorator, in that case, take a look at any connected component in Volto to
have a glimpse on how to migrate the code.

If you were not using any of the deprecated proposals (the most common use case), then
you are good to go, and you don't have to do anything.

### Hoisting problems on some setups

Some people were experimenting weird {term}`hoisting` issues when installing dependencies. This
was caused by Babel deprecated proposals packages and its peer dependencies that
sometimes conflicted with other installed packages.

Volto's new Babel configuration uses the configuration provided by `babel-razzle-preset`
package (Razzle dependency) and delegates the dependencies management to it, except a
few Babel plugins that Volto still needs to work.

In order for your projects not have any problem with the new configuration and comply
with the new model, you need to remove any local dependency on `@babel/core` and let
Volto handle them.

```diff
diff --git a/package.json b/package.json
--- a/package.json
+++ b/package.json
@@ -183,7 +183,6 @@
     "node": "^10 || ^12 "
   },
   "dependencies": {
-    "@babel/core": "7.11.1",
     "@plone/volto": "8.9.2",
     "mrs-developer": "1.2.0",
```

### Recommended `browserslist` in `package.json`

Not a breaking change, but you might want to narrow the targets your Volto project is
targeting. This might improve your build times, as well as your bundle size. This is
the recommended `browserlist` you should include in your local `package.json`.

```json
  "browserslist": [
    ">1%",
    "last 4 versions",
    "Firefox ESR",
    "not ie 11",
    "not dead"
  ],
```

```{note}
Please notice that it does not target dead and deprecated browsers by its vendors.
```

### New webpack resolver plugin

A new webpack resolver plugin has been integrated with Volto, it reroutes
'local' resolve requests (for example `import Something from './Something'`) to
'absolute' resolve requests (like
`import Something from '@plone/myaddon/Something`). This allows the
shadow-based customization mechanisms to work consistently with add-ons and
Volto.

This is not a breaking change, and it shouldn't affect any existing code, but by
its very nature, a resolver plugin has the potential to introduce unexpected
behavior. Just be aware of its existence and take it into consideration if you
notice anything strange.

### Content Types icons

Helper method `getIcon` from `Url` has been removed in favor of `getContentIcon`
from `Content` which is now configurable.

See {ref}`contentIcons`.

## Upgrading to Volto 8.x.x

### Upgrade package.json testing configuration

The `dummy-addons-loader.js` file has been renamed to `jest-addons-loader.js`,
to be more in line with the rest of the existing files. You should add the
following value to the `moduleNameMapper` property of the `jest` key in your
project's package.json:

```json
"load-volto-addons": "<rootDir>/node_modules/@plone/volto/jest-addons-loader.js",
```

## Upgrading to Volto 7.x.x

A misspelled file has been renamed. If you import `strickthrough.svg` in your
project, you'll now find that file at `@plone/volto/icons/strikethrough.svg`.

### New webpack resolve alias for Volto themes

As a "nice to have", a new resolve alias is provided that points to Volto's
theme folder. So, in your project's `theme.config` file, you can replace:

```less
@themesFolder: '../../node_modules/@plone/volto/theme/themes';
@siteFolder: "../../theme";
@fontPath : "../../@{theme}/assets/fonts";
```
with:

```less
@themesFolder: '~volto-themes';
@siteFolder: '~@package/../theme';
@fontPath: "~volto-themes/@{theme}/assets/fonts";
```

You might consider moving your theme files to a subfolder called `site`, to
prepare for the arrival of add-ons theming and their overrides.  In that case,
you would set your `@siteFolder` to:

```
@siteFolder: '~@package/../theme/site';
```

## Upgrading to Volto 6.x.x

First, update the `package.json` of your Volto project to Volto 6.x.x.

```json
  "dependencies": {
    "@plone/volto": "6.0.0",
  }
```

```{note}
This release includes a number of changes to the internal dependencies. If you have problems building your project, you might need to remove your `node_modules` and, ultimately, also remove your `yarn.lock` file. Then run again `yarn` for rebuilding the dependencies.
```

### Upgrade to Node.js 12

We have now dependencies that requires `node >=10.19.0`. Although Node.js 10 has still LTS
"maintenance" treatment (see https://github.com/nodejs/release#release-schedule) the recommended path
is that you use from now on Node.js 12 which is LTS since last October.

### New Razzle version and related development dependencies

The underlying Razzle package has been upgraded, and although that doesn't bring any
changes in Volto itself, a lot of development dependencies have been upgraded, and they should be updated in your local projects as well. Might be that the builds will continue working if you don't update them, but it's better for you to do so for a better development experience.

### Upgrade local dependencies versions

You need to update `devDependencies` in `package.json` in your local environment:

```json
  "devDependencies": {
    "eslint-plugin-prettier": "3.1.3",
    "prettier": "2.0.5",
    "stylelint-config-idiomatic-order": "8.1.0",
    "stylelint-config-prettier": "8.0.1",
    "stylelint-prettier": "1.1.2",
  }
```

and remove entirely the `resolutions` key:

```json
  "resolutions": {
    "@plone/volto/razzle/webpack-dev-server": "3.2.0"
  }
```

### Update `package.json` config

Add this key to the `jest.moduleNameMapper`:

```json
"jest":
  "moduleNameMapper": {
    "@plone/volto/babel": "<rootDir>/node_modules/@plone/volto/babel",
  }
```

because the new version of Jest is a bit more picky when importing externals. Attention, this mapping needs to be the first, it needs to come before the ``@plone/volto/(.*)$`` key.

### Prettier

Prettier has been updated, introducing some breaking formatting changes. It's recommended that you upgrade your local version of `prettier` and reformat your code with it using:

`yarn prettier:fix`

### Stylelint

`stylelint` has been upgraded too, and it introduces some changes in the declaration
of the styles order. It's recommended that you upgrade your local version of `prettier` and reformat your code with it using:

`yarn stylelint:fix`

### CSS modules are not supported anymore

Razzle does not support them anymore, so neither do we. If you need them, you could add
a Webpack config in your local `razzle.config.js`.

### Update your eslint config

Introduced in the Volto 5 series, it's recommended that you update your local ESLint config. In the past, we used `.eslintrc` file to do so. In order to support automatically Volto add-ons, you should remove it and use a JS based config named `.eslintrc.js` with this content:

```js
const path = require('path');
const projectRootPath = path.resolve('.');
const packageJson = require(path.join(projectRootPath, 'package.json'));

// Extends ESlint configuration for adding the aliases to `src` directories in Volto add-ons
const addonsAliases = [];
if (packageJson.addons) {
  const addons = packageJson.addons;
  addons.forEach(addon => {
    const addonPath = `${addon}/src`;
    addonsAliases.push([addon, addonPath]);
  });
}

module.exports = {
  extends: './node_modules/@plone/volto/.eslintrc',
  settings: {
    'import/resolver': {
      alias: {
        map: [
          ['@plone/volto', '@plone/volto/src'],
          ...addonsAliases,
          ['@package', './src'],
        ],
        extensions: ['.js', '.jsx', '.json'],
      },
      'babel-plugin-root-import': {
        rootPathSuffix: 'src',
      },
    },
  },
};
```

### New wrappers in block editor

We have improved the overall UX of the block drag and drop feature by using the library
`react-beautiful-dnd` in the block editor. It introduces new wrappers (belonging to the
lib machinery) in the structure. The original structure and class names are still in
there (as children of these wrappers) to maintain maximum backwards compatibility. Those
might be cleaned up in next major versions, so if for some reason you have customized
the styling of your blocks in edit mode relying on the old structure, you might want to
review and adapt them.

### Update `config.js`

```{note}
This is required since Volto version 6.1.0 [1541](https://github.com/plone/volto/pull/1541)
```

Add these lines of code to the `config.js` of your project:

```js
import {
  addonRoutes as defaultAddonRoutes,
  addonReducers as defaultAddonReducers,
} from '@plone/volto/config';

export const addonRoutes = [...defaultAddonRoutes];
export const addonReducers = { ...defaultAddonReducers };
```

Update the `routes.js` of your project:

```js
import { addonRoutes } from '~/config';

const routes = [
  {
    path: '/',
    component: App, // Change this if you want a different component
    routes: [
      // Add your routes here
      ...(addonRoutes || []),
      ...defaultRoutes,
    ],
  },
];
```

## Upgrading to Volto 5.x.x

First, update the `package.json` of your Volto project to Volto 5.x.x.

```json
  "dependencies": {
    "@plone/volto": "5.0.0",
  }
```

### New lazy loading boilerplate

Volto is now capable of splitting and lazy loading components. This allows for better
performance and reduced bundle sizes, the client also has to parse and load less code,
improving the user experience, especially on mobile devices.

The boilerplate includes changes in the structural foundation of Volto itself. So if you
have updated in your projects any of these components:

- `src/helpers/Html/Html.jsx`
- `src/components/theme/App/App.jsx`
- `src/server.jsx`
- `src/client.jsx`

you should adapt them to the newest changes in Volto source code. You can do that by
diffing the new ones with your versions.

### Testing lazy loaded components

The whole process has been designed to have a minimal impact in existing projects.
However, only one thing should be changed in your components tests, especially if your components are composed of original Volto components (not Semantic UI ones, though).

You should adapt them by mocking the Volto component or resolve (await) in an
async construction before the test is fired. See this CodeSandbox example:

https://codesandbox.io/p/sandbox/loadable-async-tests-l2bx9?file=%2Fsrc%2FApp.js

```jsx
import React from "react";
import { render } from "@testing-library/react";
import App from "./App";
import { Component1, Component2 } from "./components";

describe("CustomComponent", () => {
  it("rendered lazily", async () => {
    const { container, getByText } = render(<App />);

    await Component1;
    await Component2;

    expect(container.firstChild).toMatchSnapshot();
    expect(getByText("Component1"));
    expect(getByText("Component2"));
  });
```

There is also another pattern used in Volto core for testing you can transform your test
to be async aware like this:

```diff
--- a/src/components/manage/Preferences/PersonalPreferences.test.jsx
+++ b/src/components/manage/Preferences/PersonalPreferences.test.jsx
@@ -3,6 +3,7 @@ import renderer from 'react-test-renderer';
 import { Provider } from 'react-intl-redux';
 import configureStore from 'redux-mock-store';
 import { MemoryRouter } from 'react-router-dom';
+import { wait } from '@testing-library/react';

 import PersonalPreferences from './PersonalPreferences';

@@ -13,7 +14,7 @@ jest.mock('react-portal', () => ({
 }));

 describe('PersonalPreferences', () => {
-  it('renders a personal preferences component', () => {
+  it('renders a personal preferences component', async () => {
     const store = mockStore({
       intl: {
         locale: 'en',
@@ -36,7 +37,8 @@ describe('PersonalPreferences', () => {
         </MemoryRouter>
       </Provider>,
     );
-    const json = component.toJSON();
-    expect(json).toMatchSnapshot();
+    await wait(() => {
+      expect(component.toJSON()).toMatchSnapshot();
+    });
   });
 });
```

### Helmet title it's now centralized in `View.jsx`

All the calls for updating the title in the document performed by `Helmet` are now
centralized in the `View.jsx` components. It's recommended to remove all the Helmet
calls for updating the title from your components especially if you are using some
SEO add-ons for Volto, since not doing that could interfere with them.

## Upgrading to Volto 4.x.x

First, update your `package.json` to Volto 4.x.x.

```json
  "dependencies": {
    "@plone/volto": "4.0.0",
  }
```

### New initial blocks per content type setting in Alpha 37

Not a breaking change, but now there's a new setting in Blocks, `initialBlocks` where you can define the initial blocks for all content types. You can override the default ('title' and a 'text' block) and provide your own by modifying the configuration object:

```js
const initialBlocks = {
    Document: ['leadimage', 'title', 'text', 'listing' ]
};
```

provide an empty object if you don't want to define any additional initial blocks and keep the default.

```js
const initialBlocks = {};
```

### ImageSidebar moved to Image Block directory in Alpha 29

For better resource grouping, the `ImageSidebar` component has been moved to the `Image` block component directory: `components/manage/Blocks/Image`

### Copy `yarn.lock` from `volto-starter-kit` in Alpha 17

Due to changes in the dependency tree, it's required to use a specific `yarn.lock` file by deleting it and copy the one here: https://github.com/plone/volto-starter-kit/blob/master/yarn.lock before upgrading to Volto alpha 17.

### Forked Helmet into Volto core

Due to the inactivity of the Helmet project, we decided to fork it to the core. It's part of the Volto helpers now. You have to update your imports accordingly. Please notice that now it's a named import:

```diff
--- a/src/components/Views/ReportView.jsx
+++ b/src/components/Views/ReportView.jsx
@@ -1,6 +1,6 @@
 import React from 'react';
 import PropTypes from 'prop-types';
-import Helmet from 'react-helmet';
+import { Helmet } from '@plone/volto/helpers';
 import { defineMessages, injectIntl, FormattedMessage } from 'react-intl';
 import { format, parse } from 'date-fns';
 import { filter, map } from 'lodash';
```

### Alpha 16 is a brownbag release

There was a problem with the projects using Volto eslint config when upgrading to the latest versions related to typescript, we will take of that in the near future. So skip this version.

### Stylelint and prettier config in Alpha 14

In your project's boilerplate, you need to update the stylelint and prettier configuration accordingly to the changes made in Alpha 14 in `package.json` like this:

```diff
diff --git a/package.json b/package.json
index 7c8194c..5c63469 100644
--- a/package.json
+++ b/package.json
@@ -46,26 +46,51 @@
   },
   "prettier": {
     "trailingComma": "all",
-    "singleQuote": true
+    "singleQuote": true,
+    "overrides": [
+      {
+        "files": "*.overrides",
+        "options": {
+          "parser": "less"
+        }
+      }
+    ]
   },
   "stylelint": {
     "extends": [
-      "stylelint-config-standard",
-      "stylelint-config-idiomatic-order",
-      "./node_modules/prettier-stylelint/config.js"
-    ]
+      "stylelint-config-idiomatic-order"
+    ],
+    "plugins": [
+      "stylelint-prettier"
+    ],
+    "rules": {
+      "prettier/prettier": true,
+      "rule-empty-line-before": [
+        "always-multi-line",
+        {
+          "except": [
+            "first-nested"
+          ],
+          "ignore": [
+            "after-comment"
+          ]
+        }
+      ]
+    },
+    "ignoreFiles": "theme/themes/default/**/*.overrides"
   },
   "engines": {
     "node": "^10 || ^12"
   },
   "dependencies": {
-    "@plone/volto": "4.0.0-alpha.10"
+    "@plone/volto": "4.0.0-alpha.14"
   },
   "devDependencies": {
     "eslint-plugin-prettier": "3.0.1",
-    "postcss-overrides": "3.1.4",
-    "prettier": "1.17.0",
-    "prettier-stylelint": "0.4.2"
+    "prettier": "1.19.1",
+    "stylelint-config-idiomatic-order": "6.2.0",
+    "stylelint-config-prettier": "6.0.0",
+    "stylelint-prettier": "1.1.1"
   },
   "resolutions": {
     "@plone/volto/razzle/webpack-dev-server": "3.2.0"
```

````{note}
If you are linting actively your project, the build might be broken after this update. You should run:
```
$ yarn prettier:fix
$ yarn stylelint:fix
```
then commit the changes.
````

### openObjectBrowser API change in Alpha 11

The API of the `ObjectBrowser` component changed in alpha 11 to make it more flexible.
In case you had custom blocks using it, you have to update the call in case you were using a `link` mode:

```diff
@@ -42,7 +42,7 @@ const OtherComp = ({
                     href: '',
                   });
                 }
-              : () => openObjectBrowser('link')
+              : () => openObjectBrowser({ mode: 'link' })
           }
           onChange={(name, value) => {
             onChangeBlock(block, {
```

See {ref}`openobjectbrowser-handler-api-label` for more details.

### Renaming Tiles into Blocks

An internal renaming to use the term `Blocks` everywhere was done to unify naming through the code and the documentation.

Plone RESTAPI was updated for that purpose too, and running an upgrade step (do so in Plone's Addons control panel) is required in order to migrate the data. No step is required if you are using a brand-new ZODB.

This is the version compatibility table across all the packages involved:

Volto 4 - `plone.restapi` >= 5.0.0 - `kitconcept.voltodemo` >= 2.0

```{note}
The renaming happened in Volto 4 alpha.10 and plone.restapi 5.0.0. Volto 4 alpha versions under that release use older versions of `plone.restapi` and `kitconcept.voltodemo`, however if you are using alpha releases it's recommended to upgrade to the latest alpha or the final release of Volto 4.
```

The project configuration should also be updated, in your `src/config.js`:

```diff
diff --git a/src/config.js b/src/config.js
index f1fe9c2..9517c38 100644
--- a/src/config.js
+++ b/src/config.js
@@ -16,7 +16,7 @@ import {
   settings as defaultSettings,
   views as defaultViews,
   widgets as defaultWidgets,
-  tiles as defaultTiles,
+  blocks as defaultBlocks,
 } from '@plone/volto/config';

 export const settings = {
@@ -31,6 +31,6 @@ export const widgets = {
   ...defaultWidgets,
 };

-export const tiles = {
-  ...defaultTiles,
+export const blocks = {
+  ...defaultBlocks,
 };
```

### Add theme customization to your project

Volto 4 now also expects a file named `src/theme.js` with this content by default:

```js
import 'semantic-ui-less/semantic.less';
import '@plone/volto/../theme/themes/pastanaga/extras/extras.less';
```

### Remove enzyme configuration

Enzyme has been removed, in favor of `@testing-library/react`, and the configuration should be removed in `package.json`:

``` diff
diff --git a/package.json b/package.json
index 27c7f8d..8f5f088 100644
--- a/package.json
+++ b/package.json
@@ -44,9 +44,6 @@
       "default",
       "jest-junit"
     ],
-    "snapshotSerializers": [
-      "enzyme-to-json/serializer"
-    ],
     "transform": {
       "^.+\\.js(x)?$": "babel-jest",
       "^.+\\.css$": "jest-css-modules",
```

### Blocks engine - Blocks configuration object

The blocks engine was updated and there are some important breaking changes, in case that
you've developed custom blocks. The configuration object is now unified and expresses all
the properties to model a block. This is how a block in the `defaultBlocks` object looks
like:

```js
const defaultBlocks = {
  title: {
    id: 'title', // The name (id) of the block
    title: 'Title', // The display name of the block
    icon: titleSVG, // The icon used in the block chooser
    group: 'text', // The group (blocks can be grouped, displayed in the chooser)
    view: ViewTitleBlock, // The view mode component
    edit: EditTitleBlock, // The edit mode component
    restricted: false, // If the block is restricted, it won't show in in the chooser
    mostUsed: false, // A meta group `most used`, appearing at the top of the chooser
    blockHasOwnFocusManagement: false, // Set this to true if the block manages its own focus
  },
  ...
```

There is an additional object `groupBlocksOrder` that contains an array with the order
that the blocks group should appear:

```js
const groupBlocksOrder = [
  { id: 'mostUsed', title: 'Most used' },
  { id: 'text', title: 'Text' },
  { id: 'media', title: 'Media' },
  { id: 'common', title: 'Common' },
];
```

You should adapt and merge the configuration of your own custom blocks to match the
`defaultBlocks` and `groupBlocksOrder` one. You can modify the order of the groups and
create your own as well.

### Blocks engine - Simplification of the edit blocks wrapper

The edit block wrapper boilerplate was quite big, and for bootstrapping an edit block you had to copy it from an existing block. Now all this boilerplate has been transferred to the Blocks Engine, so bootstrapping the edit component of a block is easier and does not require any pre-existing code.

In order to upgrade your blocks you should simplify the outer `<div>` (took as an example the Title block):

``` diff
--- a/src/components/manage/Blocks/Title/Edit.jsx
+++ b/src/components/manage/Blocks/Title/Edit.jsx
@@ -138,11 +138,7 @@ class Edit extends Component {
       return <div />;
     }
     return (
-      <div
-        role="presentation"
-        onClick={() => this.props.onSelectBlock(this.props.block)}
-        className={cx('block title', { selected: this.props.selected })}
-      >
+      <>
         <Editor
           onChange={this.onChange}
           editorState={this.state.editorState}
@@ -185,7 +181,7 @@ class Edit extends Component {
             this.node = node;
           }}
         />
-      </div>
+      </>
     );
   }
 }
```

The blocks engine now takes care of the keyboard navigation of the blocks, so you need to remove the outer `<div>` from your custom block, then your block doesn't have to react to the change on `this.props.selected` either, because it's also something that the blocks engine already does for you.

The focus management is also transferred to the engine, so it's not needed for your block to manage the focus. However, if your block does indeed require to manage its own focus, then you should mark it with the `blockHasOwnFocusManagement` property in the blocks configuration object:

```{code-block} jsx
:linenos:
:emphasize-lines: 10
    text: {
      id: 'text',
      title: 'Text',
      icon: textSVG,
      group: 'text',
      view: ViewTextBlock,
      edit: EditTextBlock,
      restricted: false,
      mostUsed: false,
      blockHasOwnFocusManagement: true,
    },
```

### Default view renaming

The default view for content types `DocumentView.jsx` has been renamed to a more appropriate `DefaultView.jsx`. This view contains the code for rendering blocks in case the content type has been Blocks enabled. Enable Blocks on your content types by composing the view of your content type using `DefaultView` component.

### Deprecations

- The old messages container has been removed since it's not used any more by Volto. We changed it to use the `Toast` library.
- Improved the Pastanaga Editor block wrapper container layout, deprecating the hack `.ui.wrapper > *`.

## Upgrading to Volto 3.x

Volto was upgraded to use Razzle 3.0.0 which is not a breaking change itself,
but it forces some changes in the boilerplate on your Volto projects. You
should change the babel config by deleting .babelrc file and creating a new
file `babel.config.js` with these contents:

```js
module.exports = require('@plone/volto/babel');
```

Then update your `package.json` to Volto 3.x.

```json
  "dependencies": {
    "@plone/volto": "3.0.0",
  }
```

Volto 3.x is compatible with the new changes introduced in the vocabularies
endpoint in `plone.restapi` 4.0.0. If you custom-build a widget based in the
Volto ones, you should update them as well. Volto updated its own widget set to
support them:

- `components/manage/Widgets/ArrayWidget`
- `components/manage/Widgets/SelectWidget`
- `components/manage/Widgets/TokenWidget`

They all use `react-select` third party library for render it.

## Upgrading to Volto 2.x

### Improved Blocks HOC

The Blocks HOC (High Order Component) was changed to lift off some
features from the blocks themselves, and now it takes care of them by itself.

- The delete block feature was moved to it
- The keylisteners for navigating through blocks was moved to it
- The properties passed down to the blocks are improved and documented

This change only applies to your existing blocks, you have to update them
accordingly by deleting the trash icon and action from the end of your blocks

```jsx
{this.props.selected && (
  <Button
    icon
    basic
    onClick={() => this.props.onDeleteBlock(this.props.block)}
    className="block-delete-button"
  >
    <Icon name={trashSVG} size="18px" />
  </Button>
)}
```

Modify the parent element of your block making these changes:

```jsx
<div
  role="presentation"
  onClick={() => this.props.onSelectBlock(this.props.block)}
  className={cx('block hero', {
    selected: this.props.selected,
  })}
  tabIndex={0}
  onKeyDown={e =>
    this.props.handleKeyDown(
      e,
      this.props.index,
      this.props.block,
      this.node
    )
  }
  ref={node => {
    this.node = node;
  }}
>
```

- Add the keylisteners to the parent element of your block

```jsx
  onKeyDown={e =>
    this.props.handleKeyDown(
      e,
      this.props.index,
      this.props.block,
      this.node
    )
  }
```

- Add a ref to it and assign it to `this.node`.

```jsx
  ref={node => {
    this.node = node;
  }}
```

- Add a proper role for it

```jsx
  role="presentation"
```

Take a look into the implementation of the default Volto blocks to get a grasp
on all the edge cases related to keyboard navigation and how to deal with them.

### Reordering of the internal CSS, added extra files

The internal Volto CSS has been tidied up and reordered, for that reason, some
other extras have been introduced and the theme.config in your project needs to
be updated by making sure you have these two extras in the
`theme.config` file:

```less
/* Extras */
@main        : 'pastanaga';
@custom      : 'pastanaga';
```
