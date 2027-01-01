---
myst:
  html_meta:
    "description": "How to shadow a component or module in Volto"
    "property=og:description": "How to shadow a component or module in Volto"
    "property=og:title": "Shadow a component or module in Volto"
    "keywords": "Volto, shadow, override, component, frontend"
---

# Shadow a component or module

Component or module shadowing allows you to override a component from an existing package in a clean and structured way, without directly modifying third-party code.
This technique is particularly useful for customizing the behavior or appearance of specific components in Volto or any add-ons.

This mechanism is powered by Webpack's [`resolve.alias`](https://webpack.js.org/configuration/resolve/#resolvealias), which maps a module path to an alternative file or folder.
Webpack resolves the override at build time, replacing the original module with your custom implementation.

To shadow a component, perform the following tasks.

-   Locate the component you want to override or shadow.
-   Replicate the component's original folder structure inside a {file}`src/customizations` folder in your add-on.


## Folders and files hierarchy structure pattern for shadowing

To shadow components, you must follow a file structure pattern.


### Customize Volto core components or modules

Assume the component you want to shadow is located in Volto core at {file}`node_modules/@plone/volto/src/components/theme/Logo/Logo.svg`.

To customize a Volto core component, the first folder must be {file}`volto`.
Replicate this structure under {file}`src/customizations` as shown.

```text
customizations/
└── volto/
    └── components/
        └── theme/
            └── Logo/
                └── Logo.svg
```

```{note}
Please note the absence of the {file}`src/` folder in the shadowed module paths.
This is because the build ignores and removes the {file}`src/` prefix when resolving modules.
```

```{tip}
Use absolute imports in your shadowed modules to avoid resolution issues.
```


### Customize add-ons components or modules

Assume the component you want to shadow is located in an add-on at {file}`node_modules/@kitconcept/volto-light-theme/src/components/Header/Header.tsx`.

To customize this add-on component, the first folder must be the full name of the add-on, {file}`@kitconcept/volto-light-theme`.
The full filepath must include the namespace, if any, separated in folders.
You'll need to replicate this structure under {file}`src/customizations` as shown.

```text
customizations/
└── @kitconcept/
    └── volto-light-theme/
        └── components/
            └── Header/
                └── Header.tsx
```


(shadow-by-file-label)=

## Shadow the file that an import leads to

```{versionadded} Volto 20.0.0
```

By default, Volto compares the text of each import with a list of aliases.
That leaves some files out, for example {file}`index` files and packages that aren't add-ons.

Volto can instead let webpack find the file first, and then check whether that file has a shadow.
It doesn't matter how the import is written.
Plone Aurora works in this way too.

To turn this on, set `shadowByFile` in the {file}`volto.config.js` file of your project.

```js
module.exports = {
  addons: ['my-add-on'],
  shadowByFile: true,
};
```

Your existing {file}`customizations` folders keep working.
You can then also shadow the following.

-   {file}`index` files.
-   JSON files.
-   Files that are imported with their extension.
-   Files of any installed package that is published as ES modules, not only of registered add-ons.
    If your shadow imports from the package, add it to the `dependencies` of your add-on.
    If the package has two builds, shadow the file of the one that `module` in its {file}`package.json` leads to.

```{warning}
Shadows that had no effect until now can start to work.
Check the {file}`customizations` folders of your project and its add-ons before you turn this on.
```


### Wrap the original

With `shadowByFile`, a shadow can import the file that it replaces.
It then gets the original, so you can extend a component without copying it.

```jsx
// customizations/volto/components/theme/Logo/Logo.jsx
import Original from '@plone/volto/components/theme/Logo/Logo';

const Logo = (props) => (
  <div className="framed">
    <Original {...props} />
  </div>
);

export default Logo;
```

Import the file itself, not an {file}`index` file that exports it, such as `@plone/volto/components`.
That file leads to your shadow again.

If several add-ons shadow the same file, the add-on that is loaded last wins.
When that shadow imports the original, it gets the shadow of the add-on before it.
To always get the file of Volto itself, import it from `@plone/volto-original`.


### Limitations

-   A file that a style sheet imports with a relative path can't be shadowed.
-   Volto reads the shadows when it starts.
    Restart it after you add or remove one.
-   Unit tests don't use the shadows.


### Shadows without effect

With `shadowByFile`, Volto shows a warning when it starts, or builds, for each file in {file}`customizations` that has no effect.
This happens in the following cases.

-   The package isn't installed.
-   The package has no such file.
    It may have moved in a new version.
-   The package is compiled, such as `@plone/components`.
    Volto doesn't use its source files.
-   The package is a CommonJS package that isn't an add-on.


## Debug shadowing

You can enable an environment variable to help debug shadowing issues.
Set the `DEBUG` environment variable to `shadowing:*` to see detailed logs about the module resolution process.

```shell
DEBUG=volto:shadowing pnpm start
```


## Identify components to shadow

To determine what and where to shadow:

-   Use the React Developer Tools add-on for either [Firefox](https://addons.mozilla.org/en-US/firefox/addon/react-devtools/) or [Chrome](https://chromewebstore.google.com/detail/react-developer-tools/fmkadmapgofadopljbjfkapdkoienihi) to inspect the live DOM tree and identify component names.
-   Search those component names in the corresponding source package inside {file}`node_modules/`.
-   Follow import paths and folder structures to map to the original file.


## Caution when upgrading

```{warning}
If you update a dependency or add-on that contains shadowed components, always verify whether the shadowed component's structure, API, or dependencies have changed.

Failure to adapt your shadowed code to the new version may break your application silently or cause unexpected behavior.
```


## Clarification: only registered add-ons can be shadowed

Unless you set `shadowByFile`, as described in {ref}`shadow-by-file-label`, shadowing only works with *registered add-ons* (see {doc}`./add-ons/install-an-add-on`) that are explicitly declared as such in {file}`registry.config.ts`.
If you attempt to shadow a module from a package that is not registered as an add-on, the override will *not be resolved*, and your changes will be silently ignored.
Always ensure the package you want to shadow is installed and registered in your application configuration.


## Summary

-   Component shadowing is safe and modular when done properly.
-   The key is to mirror the original file path in the {file}`src/customizations` folder.
-   Only registered add-ons can be shadowed, unless you set `shadowByFile`.
-   Keep your shadowed components up to date with upstream changes.
