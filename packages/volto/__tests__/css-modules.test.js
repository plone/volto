import fs from 'fs';
import os from 'os';
import path from 'path';
import { createRequire } from 'module';

/**
 * Volto builds twice. The client build delivers the CSS, the server build
 * renders the markup. A CSS module works only when both builds give its
 * classes the same names. Otherwise the server sends markup the stylesheet has
 * no rule for, and the element stays unstyled after a full page load.
 *
 * These tests compile small fixtures with the webpack rules Volto really uses.
 * The configuration comes from the same two functions that `razzle build` and
 * `razzle start` call, with Volto's own `razzle.config.js`.
 */

const nodeRequire = createRequire(import.meta.url);
const webpack = nodeRequire('webpack');
const MiniCssExtractPlugin = nodeRequire('mini-css-extract-plugin');
const createConfig = nodeRequire('@plone/razzle/config/createConfigAsync');
const loadRazzleConfig = nodeRequire('@plone/razzle/config/loadRazzleConfig');

const NODE_ENV = { dev: 'development', prod: 'production' };

const FONT = Buffer.from('not a real font, only bytes to compare');
const DATA_URI =
  'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciLz4=';

function writeFixtures(dir, ext) {
  const files = {
    'module.js': [
      `import styles from './Example.module.${ext}';`,
      'export const className = styles.container;',
      "export const dashed = styles['with-dash'];",
    ],
    [`Example.module.${ext}`]: [
      '.container {',
      '  color: red;',
      '}',
      '.with-dash {',
      '  color: blue;',
      '}',
    ],
    'assets.js': [`import './assets.${ext}';`],
    [`assets.${ext}`]: [
      '@font-face {',
      "  font-family: 'Example';",
      "  src: url('./example.woff2');",
      '}',
      '.inline {',
      `  background-image: url('${DATA_URI}');`,
      '}',
    ],
  };
  Object.entries(files).forEach(([name, lines]) =>
    fs.writeFileSync(path.join(dir, name), `${lines.join('\n')}\n`),
  );
  fs.writeFileSync(path.join(dir, 'example.woff2'), FONT);
}

// Volto compiles LESS only in its own folders and in add-ons. The fixtures
// live in a temporary folder, so that folder joins the list. The loaders of
// the rule stay as they are.
function includeFolder(rules, dir) {
  rules.forEach((rule) => {
    if (rule.test instanceof RegExp && rule.test.test('a.less')) {
      rule.include = [...rule.include, dir];
    }
  });
}

function compile(config) {
  return new Promise((resolve, reject) => {
    webpack(config, (error, stats) => {
      if (error) return reject(error);
      if (stats.hasErrors()) {
        return reject(new Error(stats.toString({ all: false, errors: true })));
      }
      resolve();
    });
  });
}

/**
 * Compile one entry of the fixture folder for one target and return what the
 * bundle exports, together with the CSS a browser would get.
 */
async function build({ razzleConfig, env, target, dir, entry }) {
  const { razzle, razzleOptions, webpackObject, plugins, paths } = razzleConfig;
  const voltoConfig = await createConfig(
    target,
    env,
    razzle,
    webpackObject,
    false,
    paths,
    plugins,
    razzleOptions,
  );
  includeFolder(voltoConfig.module.rules, dir);

  const output = path.join(dir, 'dist', `${entry}-${env}-${target}`);
  const extract = target === 'web' && env === 'prod';
  await compile({
    mode: NODE_ENV[env],
    // The SCSS rule needs source maps, `resolve-url-loader` reads them.
    devtool: voltoConfig.devtool,
    target,
    context: voltoConfig.context,
    entry: path.join(dir, `${entry}.js`),
    output: {
      path: output,
      filename: 'entry.js',
      publicPath: '/',
      library: { type: 'commonjs2' },
    },
    optimization: { minimize: false },
    resolve: voltoConfig.resolve,
    resolveLoader: voltoConfig.resolveLoader,
    module: voltoConfig.module,
    plugins: extract
      ? [new MiniCssExtractPlugin({ filename: 'entry.css' })]
      : [],
  });

  // In development the client bundle adds its CSS to the document itself.
  document.querySelectorAll('style').forEach((style) => style.remove());
  const exported = nodeRequire(path.join(output, 'entry.js'));
  const css = extract
    ? fs.readFileSync(path.join(output, 'entry.css'), 'utf-8')
    : [...document.querySelectorAll('style')]
        .map((style) => style.textContent)
        .join('\n');

  return { ...exported, css, output };
}

const selector = (className) => `.${className.replace(/[^\w-]/g, '\\$&')}`;

const builds = [
  ['prod', 'css'],
  ['prod', 'less'],
  ['prod', 'scss'],
  ['dev', 'css'],
  ['dev', 'less'],
  ['dev', 'scss'],
];

// Prepare the fixtures and the configuration for the tests of one build.
function setup(env, ext) {
  const originalNodeEnv = process.env.NODE_ENV;
  const context = {};

  beforeAll(async () => {
    process.env.NODE_ENV = NODE_ENV[env];
    context.env = env;
    context.dir = fs.mkdtempSync(path.join(os.tmpdir(), 'volto-css-modules-'));
    writeFixtures(context.dir, ext);
    context.razzleConfig = await loadRazzleConfig(webpack);
  });

  afterAll(() => {
    process.env.NODE_ENV = originalNodeEnv;
    fs.rmSync(context.dir, { recursive: true, force: true });
  });

  return context;
}

describe.each(builds)(
  'CSS module in a %s build, written as .%s',
  (env, ext) => {
    const context = setup(env, ext);
    let client;
    let server;

    beforeAll(async () => {
      client = await build({ ...context, target: 'web', entry: 'module' });
      server = await build({ ...context, target: 'node', entry: 'module' });
    }, 120000);

    it('gets the class name on the server that the stylesheet has a rule for', () => {
      expect(server.className).toBe(client.className);
      expect(client.css).toContain(selector(server.className));
    });

    it('keeps the local name readable in the class name', () => {
      expect(server.className).toMatch(
        /^Example-module__container___[\w+/-]+$/,
      );
    });

    it('exports a local name with a dash under that name', () => {
      expect(client.dashed).toEqual(expect.any(String));
      expect(server.dashed).toEqual(expect.any(String));
    });
  },
);

describe.each(builds)('url() in a %s build, written in .%s', (env, ext) => {
  const context = setup(env, ext);
  let client;

  beforeAll(async () => {
    client = await build({ ...context, target: 'web', entry: 'assets' });
  }, 120000);

  it('points to the font file that the build emits', () => {
    const [, url] =
      client.css.match(
        /url\(["']?(\/static\/media\/example\.[^"')]+)["']?\)/,
      ) || [];

    expect(url).toMatch(/\.woff2$/);
    expect(fs.readFileSync(path.join(client.output, url))).toEqual(FONT);
  });

  it('keeps a data URI as it is', () => {
    expect(client.css).toContain(DATA_URI);
  });
});
