import { createRequire } from 'module';
import fs from 'fs';
import os from 'os';
import path from 'path';

const require = createRequire(import.meta.url);
const base = path.resolve(__dirname, '..');

/** The webpack configuration of Volto, with this `volto.config.js`. */
async function getConfig(target, voltoConfig) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'volto-config-'));
  const file = path.join(dir, 'volto.config.js');
  fs.writeFileSync(file, `module.exports = ${JSON.stringify(voltoConfig)};`);
  vi.stubEnv('VOLTOCONFIG', file);
  // It reads the setting when it's loaded.
  delete require.cache[require.resolve('../razzle.config.js')];
  const { modifyWebpackConfig, plugins } = require('../razzle.config.js');
  fs.rmSync(dir, { recursive: true });

  const createConfig = require(
    path.join(base, 'node_modules/@plone/razzle/config/createConfigAsync.js'),
  );
  return createConfig(
    target,
    'prod',
    { modifyWebpackConfig, plugins },
    require('webpack'),
    false,
    undefined,
    [],
    require('@plone/razzle/config/defaultOptions'),
  );
}

const names = (plugins) => plugins.map((plugin) => plugin.constructor.name);

describe('shadowByFile in volto.config.js', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it.each(['web', 'node'])('is off by default (%s)', async (target) => {
    const config = await getConfig(target, { addons: [] });
    expect(names(config.plugins)).not.toContain('ShadowingPlugin');
    expect(names(config.resolve.plugins)).toContain('RelativeResolverPlugin');
  });

  it.each(['web', 'node'])('replaces the aliases (%s)', async (target) => {
    const config = await getConfig(target, { addons: [], shadowByFile: true });
    expect(names(config.plugins)).toContain('ShadowingPlugin');
    expect(names(config.resolve.plugins)).not.toContain(
      'RelativeResolverPlugin',
    );
  });
});
