const { test, before } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

let hooks;
let catalog;

before(async () => {
  const { buildCatalog } = await import('./build-catalog.mjs');
  catalog = buildCatalog();
  fs.writeFileSync(
    path.join(__dirname, 'catalog.json'),
    `${JSON.stringify(catalog, null, 2)}\n`,
  );
  ({ hooks } = require('./catalog.cjs'));
});

test('lists the packages of the repository at their versions', () => {
  const volto = require('../volto/package.json');
  assert.equal(catalog['@plone/volto'], volto.version);
  assert.ok(catalog['@plone/razzle']);
  assert.ok(catalog.react);
});

test("keeps the project's own catalog over the shared one", () => {
  const config = hooks.updateConfig({
    catalogs: { default: { react: '1.0.0' } },
  });
  assert.equal(config.catalogs.default.react, '1.0.0');
});

test('gives every dependency the Volto of the catalog', () => {
  const config = hooks.updateConfig({});
  const [major] = catalog['@plone/volto'].split('.');
  assert.equal(config.overrides[`@plone/volto@^${major}.0.0-0`], 'catalog:');
});

test('leaves the packages that the project overrides', () => {
  const config = hooks.updateConfig({
    overrides: { '@plone/volto': 'workspace:*' },
  });
  assert.equal(config.overrides['@plone/volto'], 'workspace:*');
  assert.ok(
    !Object.keys(config.overrides).some((key) =>
      key.startsWith('@plone/volto@'),
    ),
  );
});
