// Writes `catalog.json`, the pnpm catalog that `catalog.cjs` gives to the
// projects that run Volto from its published packages.
//
// It holds the versions that go with this release of Volto:
//
// - the `catalog.json` of the repository, the versions that the packages share,
//   such as React, Vitest and the `@plone/*` packages shared with Plone Aurora;
// - the `@plone/*` packages of this repository, at their current versions;
// - the tools that Volto uses and a project runs too.
//
// `pnpm pack` runs it, so a release publishes the versions of the packages
// released before it.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const packageDir = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(packageDir, '../..');

// Taken from the `package.json` of `@plone/volto`, when they are not in the
// catalog of the repository.
export const VOLTO_TOOLS = [
  '@axe-core/playwright',
  '@playwright/test',
  '@plone/controlpanels',
  '@storybook/addon-docs',
  '@storybook/addon-links',
  '@storybook/addon-webpack5-compiler-babel',
  '@storybook/react',
  '@storybook/react-webpack5',
  '@testing-library/jest-dom',
  '@testing-library/react',
  '@vitejs/plugin-react',
  'jsdom',
  'oxlint',
  'postcss-less',
  'postcss-scss',
  'prettier',
  'react-test-renderer',
  'storybook',
  'stylelint',
  'stylelint-config-idiomatic-order',
  'stylelint-prettier',
  'vitest',
];

function readJson(file) {
  return JSON.parse(fs.readFileSync(file, 'utf-8'));
}

export function buildCatalog(root = repoRoot) {
  const catalog = { ...readJson(path.join(root, 'catalog.json')) };
  const packagesDir = path.join(root, 'packages');

  const volto = readJson(path.join(packagesDir, 'volto/package.json'));
  for (const name of VOLTO_TOOLS) {
    const version = volto.dependencies[name] ?? volto.devDependencies[name];
    if (!version) throw new Error(`@plone/volto doesn't depend on ${name}`);
    if (version !== 'catalog:') catalog[name] = version;
  }

  for (const dir of fs.readdirSync(packagesDir)) {
    const packageJsonPath = path.join(packagesDir, dir, 'package.json');
    if (!fs.existsSync(packageJsonPath)) continue;
    const { name, version, private: isPrivate } = readJson(packageJsonPath);
    if (isPrivate || !name.startsWith('@plone/')) continue;
    catalog[name] = version;
  }

  return Object.fromEntries(
    Object.entries(catalog).sort(([a], [b]) => a.localeCompare(b)),
  );
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  fs.writeFileSync(
    path.join(packageDir, 'catalog.json'),
    `${JSON.stringify(buildCatalog(), null, 2)}\n`,
  );
}
