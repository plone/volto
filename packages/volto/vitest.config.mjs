import { configDefaults, defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { existsSync } from 'fs';
import path from 'path';
import { svgLoader } from './vite-plugins/svg.mjs';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const projectRoot = path.resolve(__dirname);

const {
  createBlocksDocsLoader,
} = require('@plone/registry/create-blocks-docs-loader');
// The block docs of core and volto-slate, as the build collects them.
const blocksDocsLoaderPath = createBlocksDocsLoader([
  path.resolve(__dirname, 'src'),
  path.resolve(__dirname, '../volto-slate/src'),
]);

const sharedAliases = {
  '@plone/volto': path.resolve(__dirname, 'src'),
  '@plone/volto-slate': path.resolve(__dirname, '../volto-slate/src'),
  '@root': path.resolve(__dirname, 'src'),
  '@plone/components': path.resolve(__dirname, '../components/src'),
  'promise-file-reader': require.resolve('promise-file-reader'),
  'react-dropzone': require.resolve('react-dropzone'),
  'prop-types': require.resolve('prop-types'),
  'react-intl-redux': require.resolve('react-intl-redux'),
  'load-blocks-docs': blocksDocsLoaderPath,
};

// volto-slate specific aliases
const voltoSlateAliases = {
  ...sharedAliases,
  'react-test-renderer': require.resolve('react-test-renderer'),
  'redux': require.resolve('redux'), 
};

const sharedPlugins = [
  react(),
  svgLoader({
    svgoConfig: {
      plugins: [
        {
          name: 'preset-default',
          params: {
            overrides: {
              convertPathData: false,
              removeViewBox: false,
            },
          },
        },
        'removeTitle',
        'removeUselessStrokeAndFill',
      ],
    },
  }),
];

// Add-ons load this config, and replace the plugins and aliases of its root with
// their own. `extends: false` and the options repeated in each project keep the
// ones that Volto needs. Since Vitest 5, projects inherit the root by default.
const voltoSlateProject = {
  extends: false,
  test: {
    name: 'volto-slate',
    root: '../volto-slate',
    isolate: true,
    globals: true,
    environment: 'jsdom',
    setupFiles: [
      `${projectRoot}/test-setup-globals.js`,
      `${projectRoot}/test-setup-config.jsx`,
      `${projectRoot}/test-addons-loader.js`,
    ],
    globalSetup: `${projectRoot}/global-test-setup.js`,
  },
  resolve: {
    alias: voltoSlateAliases,
  },
  plugins: sharedPlugins,
};

// Add-ons load this config from their own folder, where the volto-slate folder
// doesn't exist. Vitest 5 fails to start when the root of a project is missing.
const hasVoltoSlate = existsSync(path.resolve(voltoSlateProject.test.root));

export default defineConfig({
  plugins: sharedPlugins,
  resolve: {
    alias: sharedAliases,
  },
  test: {
    projects: [
      // Volto main project
      {
        extends: false,
        test: {
          name: 'volto',
          root: '.',
          // The Playwright acceptance tests share the `*.test.ts` file name.
          exclude: [...configDefaults.exclude, 'acceptance/**'],
          isolate: true,
          globals: true,
          environment: 'jsdom',
          setupFiles: [
            `${projectRoot}/test-setup-globals.js`,
            `${projectRoot}/test-setup-config.jsx`,
            `${projectRoot}/test-addons-loader.js`,
          ],
          globalSetup: `${projectRoot}/global-test-setup.js`,
        },
        resolve: {
          alias: sharedAliases,
        },
        plugins: sharedPlugins,
      },
      ...(hasVoltoSlate ? [voltoSlateProject] : []),
    ],
    snapshotFormat: { printBasicPrototype: false },
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      include: [
        'src/**/*.{test,spec}.{js,ts,jsx,tsx}',
        '__test__/**/*.{test,spec}.{js,ts,jsx,tsx}',
        '../volto-slate/src/**/*.{test,spec}.{js,ts,jsx,tsx}',
      ],
      exclude: [
        'node_modules/**',
        '**/dist/**',
        '**/*.config.{js,ts}',
      ],
    },
  },
});