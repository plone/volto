---
myst:
  html_meta:
    "description": "Developer guidelines for acceptance tests."
    "property=og:description": "Developer guidelines for acceptance tests."
    "property=og:title": "Acceptance tests"
    "keywords": "Volto, Plone, frontend, React, helper command, redux, acceptance, tests, Playwright, Cypress"
---

# Acceptance tests

Volto uses [Playwright](https://playwright.dev/) for browser-based acceptance tests.

```{deprecated} Volto 20
Cypress is deprecated in favor of Playwright.
Write new acceptance tests in Playwright.
Only the tests of the content types control panel still use Cypress, until they are migrated.
See {ref}`acceptance-tests-cypress-label`.
```

There are a number of tests available covering all the configuration use cases.
These tests have both a specific backend and frontend configuration setup and a related set of tests.
The continuous integration infrastructure runs them all automatically on every push to a branch or a pull request.

The tests can be run in headless mode (same as the CI does), or within the Playwright user interface.
The latter is the one that you run under development.


## How to run acceptance tests locally (during development)

When writing new acceptance tests, you usually want to minimize the time it takes to run the tests, while also being able to debug or inspect what's going on.

Being able to restart individual components also comes in handy.
It's recommended to start three individual terminal sessions, one each for running the Plone backend, the Volto frontend, and the acceptance tests.
All sessions should start from the `packages/volto` directory.

If you've changed any dependency, run `make install` from the repository root and commit the updated {file}`pnpm-lock.yaml` lockfile.
Otherwise acceptance tests may fail due to an out-of-sync lockfile.
See {ref}`developing-core-dependency-updates-label`.

1.  Install the browser that Playwright uses.
    You need to do this only once, and again when Volto updates Playwright.

    ```shell
    make playwright-install
    ```

1.  In the first session, start the backend server.

    ```shell
    make acceptance-backend-start
    ```

1.  In the second session, start the frontend server.

    ```shell
    make acceptance-frontend-dev-start
    ```

1.  In the third session, start the Playwright user interface.

    ```shell
    make acceptance-test
    ```

1.  Select a test in the tree to run it.

To run the tests in headless mode against the same servers, use the following command.

```shell
make ci-acceptance-test
```

To run only some of the tests, pass Playwright a part of their path or a line number.

```shell
pnpm exec playwright test --project=core core/basic/login core/blocks/blocks-grid.test.ts:63
```

All tests share one backend, and each test resets its database.
For this reason, the tests run one at a time.


### Configure the tests

The tests read the following environment variables.

`FRONTEND_URL`
:   The URL of the site under test.
    It can include a subpath, such as `http://localhost/foo`.
    The default is `http://localhost:3000`.

`API_PATH`
:   The URL of the Plone site in the backend.
    The default is `http://127.0.0.1:55001/plone`.


### Other test suites

Some suites need their own configuration of the backend and frontend.
Each suite is a project in {file}`packages/volto/playwright.config.ts`, with its tests in {file}`packages/volto/acceptance/tests`.

-   `coresandbox` tests Volto using configuration and elements that are not present in vanilla Volto.
-   `multilingual` tests the multilingual support of Volto.
-   `working-copy` tests the working copy feature of Volto.

There are convenience commands to start the servers and run the tests of each suite, such as `make multilingual-acceptance-test`.
See {file}`Makefile` at the root of the repository for more information.


## Write new acceptance tests

Go to the folder {file}`packages/volto/acceptance/tests/core` to see existing tests.

Follow these guidelines when you write a test.

-   Import `test` and `expect` from {file}`acceptance/tests/test.ts`, not from `@playwright/test`.
    This `test` resets the backend before and after each test.
-   Create the content that a test needs with `createContent`, which uses the REST API.
    Use the browser only for the behavior under test.
-   Find elements by their role, label, or text when possible.
-   Wait for a condition with `expect`, instead of for a fixed time.
-   Wrap the site's paths in `sitePath`, so that the test also passes when the site is served from a subpath.

```ts
import { createContent } from '../../content';
import { login } from '../../login';
import { sitePath } from '../../site-path';
import { expect, test } from '../../test';

test('shows the page in the folder contents', async ({ page }) => {
  await login(page);
  await createContent(page, {
    contentType: 'Document',
    contentId: 'my-page',
    contentTitle: 'My Page',
  });
  await page.goto(sitePath('/contents'));
  await expect(page.getByRole('row', { name: '/my-page' })).toBeVisible();
});
```

```{seealso}
[Playwright documentation](https://playwright.dev/docs/writing-tests)
```


### Use the helpers in an add-on

The acceptance tests of an add-on can import Volto's helpers from the checkout of Volto in its {file}`core` folder.

```ts
import { createContent } from '@plone/volto/acceptance/tests/content';
import { login } from '@plone/volto/acceptance/tests/login';
import { expect, test } from '@plone/volto/acceptance/tests/test';
```

The modules {file}`test.ts`, {file}`login.ts`, and {file}`content.ts`, and their exports `test`, `expect`, `login`, and `createContent`, are meant for add-ons and stay stable.
Other helpers can change without notice.
The release of `@plone/volto` on npm does not include them.


### Access history, Redux store, and settings

In acceptance tests, Volto exposes the history as `window.appHistory`, the {term}`Redux` store as `window.store`, and the settings as `window.settings`.
Read them with `page.evaluate`.

```ts
const token = await page.evaluate(
  () => (window as any).store.getState().userSession.token,
);
```

Volto does this when `window.__VOLTO_ACCEPTANCE__` is `true` before the page loads.
Volto's `test` sets it for you.
In the tests of your add-on, set it with `page.addInitScript`.


(acceptance-tests-cypress-label)=

## Cypress tests

```{deprecated} Volto 20
Cypress, and the commands in {file}`packages/volto/cypress/support/commands.js`, are deprecated.
```

Of Volto's own tests, only those of the content types control panel still use Cypress.
They are in {file}`packages/volto/cypress/tests/core/controlpanels`.

Install Cypress with `make cypress-install`, then start it with the following command.

```shell
make cypress-acceptance-test
```


### Helper commands

There are some helper commands in {file}`packages/volto/cypress/support/commands.js` written by Volto contributors and made available for the acceptance tests using Cypress.

The following is an example of commands used in tests:

```js
  beforeEach(() => {
    cy.autologin();
    cy.createContent({
      contentType: 'Document',
      contentId: 'my-page-1',
      contentTitle: 'My Page-1',
      allow_discussion: true,
    });
    cy.visit('/contents');
  });
```

`cy.autologin` and `cy.createContent` are commands that will auto login, then create the entered content before each test will run.
This makes it easier to focus on the `act` and `assert` actions of the tests that make use of this test hook.


### Access history, Redux store, and settings in Cypress

We expose the history, {term}`Redux` store, and settings from the app so we can easily access them and execute actions (like navigate using the router), dispatch Redux actions, or change app settings "on the fly".


#### Navigate using React router

You can navigate using the React router without reloading the page with the following command:

```js
cy.navigate('/events');
```


#### Redux store

You can access the Redux store and check for specific states and dispatch actions as shown:

```js
import { updateIntl } from 'react-intl-redux';
import deLocales from '../../locales/de.json';

const dispatch = action =>
  cy
    .window()
    .its('store')
    .invoke('dispatch', action);

dispatch(
  updateIntl({
    locale: 'de',
    messages: deLocales,
  }),
);
```

```{seealso}
[Testing Redux Store](https://www.cypress.io/blog/testing-redux-store)
```


#### Volto settings

You can modify the main Volto settings on the fly.

```js
cy.settings().then(settings => {
  settings.supportedLanguages = ['de', 'en'];
});
```
