const { test } = require('node:test');
const assert = require('node:assert/strict');
const { hooks } = require('./pnpmfile.cjs');
const settings = require('./settings.json');

test('adds the shared settings to an empty config', () => {
  const config = hooks.updateConfig({});
  assert.deepEqual(config.overrides, settings.overrides);
  assert.deepEqual(config.allowBuilds, settings.allowBuilds);
  assert.deepEqual(config.publicHoistPattern, settings.publicHoistPattern);
});

test("keeps the project's own values over the shared ones", () => {
  const config = hooks.updateConfig({
    overrides: { 'left-pad': '1.3.0' },
    allowBuilds: { 'core-js': false },
  });
  assert.deepEqual(config.overrides, {
    ...settings.overrides,
    'left-pad': '1.3.0',
  });
  assert.equal(config.allowBuilds['core-js'], false);
  assert.equal(config.allowBuilds.esbuild, true);
});

test('merges hoist patterns without duplicates', () => {
  const config = hooks.updateConfig({
    publicHoistPattern: ['*eslint*', '*types*'],
  });
  assert.deepEqual(config.publicHoistPattern, [
    '*eslint*',
    '*types*',
    ...settings.publicHoistPattern.filter((p) => p !== '*eslint*'),
  ]);
});

// The packages that Volto shares with Plone Aurora: projects must get the same
// versions as Volto.
test('sets the versions of the shared packages that Volto uses', () => {
  const catalog = require('../../catalog.json');
  const shared = Object.fromEntries(
    Object.entries(catalog).filter(([name]) => name.startsWith('@plone/')),
  );
  assert.ok(Object.keys(shared).length > 0);
  for (const [name, version] of Object.entries(shared)) {
    assert.equal(settings.overrides[name], version);
  }
});
