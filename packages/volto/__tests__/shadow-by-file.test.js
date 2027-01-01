import { execFileSync } from 'child_process';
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

/**
 * Builds `src/entry.js` of the project in the current folder with the webpack
 * and the configuration of Volto, for the target in the arguments.
 */
const BUILD = `
  const path = require('path');
  const base = ${JSON.stringify(base)};
  const fromVolto = require('module').createRequire(base + '/package.json');
  const webpack = fromVolto('webpack');
  const razzle = fromVolto('./razzle.config.js');
  const createConfig = fromVolto(
    base + '/node_modules/@plone/razzle/config/createConfigAsync.js',
  );
  const fail = (error) => {
    console.error(error);
    process.exit(1);
  };
  const target = process.argv[1];
  createConfig(
    target,
    'prod',
    { modifyWebpackConfig: razzle.modifyWebpackConfig, plugins: [] },
    webpack,
    false,
    undefined,
    [],
    fromVolto('@plone/razzle/config/defaultOptions'),
  )
    .then((config) => {
      const compiler = webpack({
        mode: 'production',
        target: config.target,
        entry: path.resolve('src/entry.js'),
        output: {
          path: path.resolve('out'),
          filename: target + '.js',
          library: { type: 'commonjs2' },
        },
        resolve: config.resolve,
        externals: config.externals,
        module: config.module,
        plugins: config.plugins.filter(
          (plugin) => plugin.constructor.name === 'ShadowingPlugin',
        ),
      });
      compiler.run((error, stats) => {
        if (error || stats.hasErrors()) {
          fail(error || stats.toString('errors-only'));
        }
        compiler.close(() => process.exit(0));
      });
    })
    .catch(fail);
`;

describe('a build with shadowByFile', () => {
  let root;

  const write = (files) => {
    for (const [file, content] of Object.entries(files)) {
      const target = path.join(root, file);
      fs.mkdirSync(path.dirname(target), { recursive: true });
      fs.writeFileSync(
        target,
        typeof content === 'string' ? content : JSON.stringify(content),
      );
    }
  };

  beforeEach(() => {
    root = fs.realpathSync(
      fs.mkdtempSync(path.join(os.tmpdir(), 'volto-shadows-')),
    );
  });

  afterEach(() => {
    fs.rmSync(root, { recursive: true, force: true });
  });

  it.each(['web', 'node'])(
    'uses the shadows of Volto and of a library (%s)',
    (target) => {
      write({
        'package.json': {
          name: 'project',
          version: '1.0.0',
          dependencies: { library: '*' },
        },
        'volto.config.js': `module.exports = {
          addons: ['my-addon'],
          shadowByFile: true,
        };`,
        'src/entry.js': `
          import config from '@plone/volto/registry';
          import { getCookieOptions } from '@plone/volto/helpers/Cookies/cookies';
          import label from 'library';

          config.settings = { cookieExpires: 1 };
          export const path = getCookieOptions({ path: 'original' }).path;
          export { label };`,
        'node_modules/library/package.json': {
          name: 'library',
          version: '1.0.0',
          main: 'index.js',
          module: 'index.mjs',
        },
        'node_modules/library/index.js': `module.exports = 'original';`,
        'node_modules/library/index.mjs': `export default 'original';`,
        'node_modules/my-addon/package.json': {
          name: 'my-addon',
          version: '1.0.0',
          main: 'src/index.js',
        },
        'node_modules/my-addon/src/index.js': `export default (config) => config;`,
        'node_modules/my-addon/src/customizations/volto/helpers/Cookies/cookies.js': `
          import { getCookieOptions as original } from '@plone/volto/helpers/Cookies/cookies';

          export const getCookieOptions = (options) => ({
            ...original(options),
            path: 'shadow of ' + original(options).path,
          });`,
        'node_modules/my-addon/src/customizations/library/index.mjs': `
          import original from 'library';

          export default 'shadow of ' + original;`,
      });
      fs.mkdirSync(path.join(root, 'node_modules/@plone'));
      fs.symlinkSync(base, path.join(root, 'node_modules/@plone/volto'), 'dir');

      execFileSync(process.execPath, ['-e', BUILD, target], {
        cwd: root,
        env: { ...process.env, NODE_ENV: 'production', VOLTOCONFIG: '' },
        stdio: 'pipe',
      });

      const { path: cookiePath, label } = require(
        path.join(root, `out/${target}.js`),
      );
      expect({ cookiePath, label }).toEqual({
        cookiePath: 'shadow of original',
        label: 'shadow of original',
      });
    },
    60000,
  );
});
