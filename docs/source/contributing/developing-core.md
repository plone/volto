---
myst:
  html_meta:
    "description": "Learn how to set up an environment to develop Volto core and the basics of the Volto monorepo."
    "property=og:description": "Learn how to set up an environment to develop Volto core and the basics of the Volto monorepo."
    "property=og:title": "Develop Volto core"
    "keywords": "pnpm, monorepo, develop, core, Volto, Plone, frontend, typescript"
---

# Develop Volto core

This chapter describes how to develop the latest version of Volto core and its libraries, packages, and apps as open source software contributions.

```{seealso}
For previous versions of Volto core, you should follow the guide in the relevant version branch to build and run the backend.

-   [Volto 17](https://github.com/plone/volto/blob/17.x.x/api/README.rst)
-   [Volto 16](https://github.com/plone/volto/blob/16.x.x/api/README.rst)

Additionally you can build each version of Volto documentation by running `make docs-html` from the root of the repository, and reading the relevant developer and contributing documentation.
```

```{seealso}
To create a full Plone project with both frontend and backend, see {doc}`plone:install/create-project-cookieplone` instead.
```


(developing-core-monorepo-structure-label)=

## Monorepo structure

The Volto core repository has the shape of a monorepo, where "mono" means "single" and "repo" is short for "repository".
This means that several apps and libraries related to each other are stored in the same repository.
They are managed together but released individually.
This allows the code to be shared effectively, and unifies tracking of changes across all of the apps and libraries.

This monorepo uses pnpm as a package manager, extensively using its {term}`workspace` feature.
It's organized in two folders, depending on whether it's a library (package) or an app.
The workspaces are located in the `packages` and `apps` folders.


### Folder layout

Volto has the following folder structure.
The package `volto` is the core code of Volto.
The app `volto` in the `apps` folder is the app that you develop Volto with.
It's named `@plone/volto-dev`, and is never published.

```text
/
├─ apps/
│  └─ volto
├─ packages/
│  ├─ components
│  ├─ coresandbox
│  ├─ registry
│  ├─ scripts
│  ├─ tsconfig
│  ├─ types
│  ├─ volto
│  └─ volto-slate
├─ ...
```


## Development prerequisites

To set up a Volto core development environment, your system must satisfy the following prerequisites.

```{include} ../_inc/_install-operating-system.md
```

-   {term}`nvm`
-   {term}`Node.js` LTS 24.x or 26.x
-   {term}`pnpm`
-   {term}`GNU make`
-   {term}`Docker`
-   {term}`Git`

```{note}
When developing Volto core, pnpm is required.
When developing a project using Plone, Yarn or other package managers may be used.
```


### nvm

```{include} ../_inc/_install-nvm.md
```


(developing-core-install-nodejs)=

### Node.js

```{include} ../_inc/_install-nodejs.md
```


### pnpm

Using corepack:

```shell
corepack prepare pnpm@latest --activate
```

```{note}
Node.js 25 and later, including Node.js 26, no longer include corepack.
Make sure that you installed it as described in {ref}`developing-core-install-nodejs`, or install pnpm with `npm` instead.
```

or using `npm`:

```shell
npm install -g pnpm@latest
```

Verify the latest version.

```shell
pnpm --version
```

Compare the output to the [latest pnpm release number](https://www.npmjs.com/package/pnpm).

```{seealso}
[pnpm installation](https://pnpm.io/installation).
```


### Make

```{include} ../_inc/_install-make.md
```


### Docker

```{include} ../_inc/_install-docker.md
```


### Git

```{include} ../_inc/_install-git.md
```


## Set up the environment

You need to perform the steps in this section only once to set up your environment.

Clone the Volto repo, and change your working directory to the cloned repository:

```shell
git clone https://github.com/plone/volto.git
cd volto
```

Install the frontend dependencies.

```shell
make install
```


(developing-core-dependency-updates-label)=

### Dependency updates

Whenever you add, remove, or update a dependency in {file}`package.json`, either in the repository root or in any workspace under {file}`packages/`, you must:

1.  Run `make install` from the repository root.
2.  Commit the updated {file}`pnpm-lock.yaml` lockfile.

If you skip these steps, the lockfile will be out of sync.
Tests may fail both locally and, after you push the commit, in continuous integration.

Additionally, after you pull changes from upstream that touch either dependencies or the lockfile, you should run `make install`.


(develop-volto-start-plone-label)=

## Start Plone

Every time you want to run Volto for core development, you will need to create two terminal sessions, one for the {ref}`backend <develop-volto-start-the-backend-label>` and one for the {ref}`frontend <develop-volto-start-the-frontend-label>`.
For both sessions, change your working directory to the root of your Volto clone.

To stop either the backend or frontend, use {kbd}`ctrl-c`.


(develop-volto-start-the-backend-label)=

### Start the backend

`````{versionadded} 18.0.0-alpha.42
Persist backend data across Docker sessions.

````{warning}
Do not use this method of persistence in a production environment.
It is intended only for development.

```{seealso}
{doc}`../deploying/index`
```
````
`````

In the first session, start the backend.
You can browse to the backend running at http://localhost:8080.

```shell
make backend-docker-start
```

When you run this command for the first time, it will download Docker images, configure the backend, create a Docker volume to persist the data named `volto-backend-data`, and start the backend.

Subsequently, when you run `make backend-docker-start`, it will only start the backend using the existing configuration and Docker image and volume.

````{note}
If you would like to start the backend with a clean data volume, you can run the following command.

```shell
docker volume rm volto-backend-data
```

Then run `make backend-docker-start` again to start the backend with a clean data volume.
````


(develop-volto-configure-backend-language-label)=

#### Configure backend language

If you use the Docker image [`plone-backend`](https://github.com/plone/container-backend), you can set its `SITE_DEFAULT_LANGUAGE` environment variable, overriding the default of `en`, when you start it.

This variable is applied only when the Plone site is created.
If you persist data through restarts, you only need to do this once.
Conversely, if you create a Plone site in the wrong language, you can delete the data volume, and recreate it with the correct language.

You can either pass an environment variable into the make command to start the backend, or export an environment variable in your shell session and start the backend.

```shell
# pass method
SITE_DEFAULT_LANGUAGE=pt-br make backend-docker-start

# export method
export SITE_DEFAULT_LANGUAGE=pt-br
make backend-docker-start
```


(develop-volto-start-the-frontend-label)=

## Start the frontend

In the second session, start the frontend, Volto.

```shell
pnpm start
```

Browse to the frontend running at http://localhost:3000.


(developing-core-run-commands-for-pnpm-workspaces-label)=

## Run commands for pnpm workspaces

As mentioned in {ref}`developing-core-monorepo-structure-label`, pnpm has the concept of {term}`workspace`.
Every package located in the {file}`packages` folder, and the app in {file}`apps/volto`, is declared as a pnpm workspace.

When developing Volto, you can run pnpm commands from either the repository root or inside the package's workspace in {file}`packages/<package_name>`.

pnpm commands will apply in the context from which they are run.
That means when you run a pnpm command from the repository root, it will apply to all workspaces.
It also means when you run a pnpm command from inside a workspace, it will apply only to that workspace.

You can also use the pnpm `--filter` feature from the repository root to apply to only the specified workspaces, as shown in the following examples.

```shell
pnpm --filter @plone/volto-dev start
```

The above command when run from the repository root will start Volto.

```shell
pnpm --filter @plone/volto-slate test
```

The above command when run from the repository root will run the tests of the Slate support for Volto.

```{seealso}
For more information about pnpm workspaces, read the [documentation of pnpm workspaces](https://pnpm.io/workspaces).
```


## Developing Volto

The Volto core code is located in the `packages/volto` folder.

````{versionchanged} 18.x.x
Since December 2023, the Volto repository is now a monorepo.
Volto is located now in the `packages/volto` folder.
You can run all the usual commands from inside that folder, but replacing `yarn` with `pnpm`, since they have similar commands and features.
````

To start Volto, run the following command from the repository root.

```shell
pnpm start
```

It runs the app in {file}`apps/volto`.
That app has the same files that the app of a project has, and uses `@plone/volto` through the workspace.
Changes that you make in {file}`packages/volto` are reloaded as you work.

You can also run commands for a specific workspace using the `--filter` feature as shown in the previous section, {ref}`developing-core-run-commands-for-pnpm-workspaces-label`.


## Develop other libraries in a workspace

If a package is a dependency of another package in the monorepo, and it's declared as a workspace, they can be declared as usual in the {file}`package.json` as follows:

```json
"dependencies": {
  "@plone/volto-slate": "workspace:*"
}
```

```{seealso}
[Documentation of pnpm workspaces](https://pnpm.io/workspaces).
```


## TypeScript

By default, the use of TypeScript is required in Plone frontend libraries, Volto itself being an exception.

```{seealso}
{ref}`typescript-policy-in-core-label`.
```

## Core libraries

The monorepository consists of several core libraries.

### Scripts

`@plone/scripts` is the placeholder of tools used by Volto and its add-ons, such as the `i18n` internationalization scripts.

### Slate support for Volto

`@plone/volto-slate` is the glue package that provides support for the Slate library in Volto.

### Packages shared with Plone Aurora

Volto installs the following packages from npm.
They are developed in the [Plone Aurora repository](https://github.com/plone/aurora), where a CI check runs the tests and the build of Volto with them.

`@plone/components`
:   A basic set of accessible components.

`@plone/quanta`
:   The components of the Quanta design system.

`@plone/registry`
:   The add-on and configuration registry.

`@plone/types`
:   The TypeScript types used in Plone.

To change one of them, open a pull request in the Plone Aurora repository.
To use a new release in Volto, update its version in both {file}`catalog.json` and {file}`packages/pnpm-plugin-volto/settings.json`, then run `pnpm install`.
Both files must have the same version, and a test checks it.

(quanta-only-in-cmsui-label)=

#### Use `@plone/quanta` only in the editing interface

As in Plone Aurora, use the components of `@plone/quanta` only in the editing interface, also known as the CMSUI, such as control panels, forms, and toolbars.
Don't use them in the public site, including the views of blocks and content types.
There, use `@plone/components` or `react-aria-components`, with your own styles.

The components use Tailwind CSS classes, and Volto doesn't include Tailwind CSS.
They are unstyled in Volto, unless the package that uses them ships its own compiled CSS, as `@plone/controlpanels` does.
Limit that CSS to the package's own markup, so it doesn't change the rest of the site.

Volto loads the basic styles of `@plone/components`, and the `--quanta-*` CSS custom properties of `@plone/quanta`, only in the editing interface.
If your theme needs them in the public site, import them in your add-on.

### Volto project generator

```{deprecated} 18.0.0-alpha.43
For Volto 18, `@plone/generator-volto` is replaced by [Cookieplone](https://github.com/plone/cookieplone).
```

`@plone/generator-volto` was a Yeoman generator that helps you set up Volto via command line.
It generated all the boilerplate needed to start developing a Plone Volto project.
It was used by `cookiecutter-plone-starter`, the deprecated way to set up Plone projects.
The generator featured an `addon` template for scaffolding Volto add-ons in your projects.


## Supported frontends

Plone 6 comes with two frontend {term}`reference implementation`s.
Volto is the default frontend, and is React-based.
Classic UI is the Python-based, server-side rendered frontend.

This is the same as that which you'll have when you follow the instructions in {doc}`plone:install/create-project-cookieplone`).


## Support libraries

Volto uses several libraries to support development.

### `volto-coresandbox`

`@plone/volto-coresandbox` is a support library used mainly for testing purposes.
It provides fixtures to bootstrap projects with configurations different than the default one.
It is used by the acceptance tests to set up different test fixtures, such as `multilingual` or `workingcopy`.
