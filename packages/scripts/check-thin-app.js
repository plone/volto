/* eslint-disable no-console */
// Builds, tests and runs an app outside the workspace, with the `@plone/*`
// packages as `pnpm pack` publishes them, to check that a project's app works
// with the published packages and nothing else.
//
// Inside the workspace, pnpm links the packages to their folders, so a file
// missing from a package, an undeclared dependency or an import into another
// package's folder still works. Outside, it doesn't.
//
// Usage, from the repository root, after `pnpm install`, with a backend on
// `RAZZLE_API_PATH`, such as the one of `make acceptance-backend-start`:
//
//   node packages/scripts/check-thin-app.js [<work-dir>]
//
// The work directory stays in place, to look at when something fails, or to
// start the server from:
//
//   cd <work-dir>/app && RAZZLE_API_PATH=http://localhost:8080/Plone pnpm start:prod
import { execFileSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const repoRoot = process.cwd();
const workDir = path.resolve(
  process.argv[2] || fs.mkdtempSync(path.join(os.tmpdir(), 'volto-thin-app-')),
);
const tarballsDir = path.join(workDir, 'tarballs');
const pluginDir = path.join(workDir, 'pnpm-plugin-volto');
const appDir = path.join(workDir, 'app');
const port = process.env.PORT || '3100';
const apiPath = process.env.RAZZLE_API_PATH || 'http://127.0.0.1:55001/plone';

function run(command, args, cwd) {
  console.log(`\n$ ${command} ${args.join(' ')}   (in ${cwd})`);
  execFileSync(command, args, { cwd, stdio: 'inherit' });
}

function readJson(file) {
  return JSON.parse(fs.readFileSync(file, 'utf-8'));
}

// 1. Pack every publishable package.
fs.rmSync(workDir, { recursive: true, force: true });
fs.mkdirSync(tarballsDir, { recursive: true });

const tarballs = {};
for (const dir of fs.readdirSync(path.join(repoRoot, 'packages')).sort()) {
  const packageDir = path.join(repoRoot, 'packages', dir);
  const packageJsonPath = path.join(packageDir, 'package.json');
  if (!fs.existsSync(packageJsonPath)) continue;
  const { name, private: isPrivate } = readJson(packageJsonPath);
  if (isPrivate) continue;
  const before = new Set(fs.readdirSync(tarballsDir));
  run('pnpm', ['pack', '--pack-destination', tarballsDir], packageDir);
  const [tarball] = fs
    .readdirSync(tarballsDir)
    .filter((file) => !before.has(file));
  tarballs[name] = path.join(tarballsDir, tarball);
}

// 2. A project gets the pnpm plugin as a config dependency, which pnpm only
// installs from a registry. Unpack it, and load it from the `.pnpmfile.cjs`.
fs.mkdirSync(pluginDir);
run(
  'tar',
  ['-xzf', tarballs['@plone/pnpm-plugin-volto'], '--strip-components=1'],
  pluginDir,
);

// 3. Copy the app, as git tracks it, and add what checks it: an add-on, the
// configuration that loads it, and the test tools.
const files = execFileSync('git', ['ls-files', 'apps/volto'], {
  cwd: repoRoot,
  encoding: 'utf-8',
})
  .split('\n')
  .filter((file) => file && file !== 'apps/volto/public');
for (const file of files) {
  const target = path.join(appDir, path.relative('apps/volto', file));
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.copyFileSync(path.join(repoRoot, file), target);
}
fs.cpSync(path.join(repoRoot, 'packages/scripts/thin-app'), appDir, {
  recursive: true,
});
fs.cpSync(
  path.join(repoRoot, 'packages/volto/public'),
  path.join(appDir, 'public'),
  { recursive: true },
);

// A project gets the packages from npm, so it uses `catalog:` for them
const packageJsonPath = path.join(appDir, 'package.json');
const packageJson = readJson(packageJsonPath);
delete packageJson.devDependencies['@plone/volto-coresandbox'];
for (const field of ['dependencies', 'devDependencies']) {
  for (const name of Object.keys(packageJson[field])) {
    packageJson[field][name] = 'catalog:';
  }
}
packageJson.dependencies['thin-app-addon'] = 'workspace:*';
for (const name of [
  '@axe-core/playwright',
  '@playwright/test',
  '@plone/scripts',
  '@testing-library/jest-dom',
  '@testing-library/react',
  '@vitejs/plugin-react',
  'jsdom',
  'react-test-renderer',
  'vitest',
]) {
  packageJson.devDependencies[name] = 'catalog:';
}
packageJson.scripts.test = 'pnpm --filter thin-app-addon test';
fs.writeFileSync(packageJsonPath, `${JSON.stringify(packageJson, null, 2)}\n`);

// The packages depend on each other by version, and these versions may not be
// on npm yet: resolve all of them to the tarballs.
const overrides = Object.entries(tarballs)
  .map(([name, tarball]) => `  '${name}': 'file:${tarball}'`)
  .join('\n');
fs.writeFileSync(
  path.join(appDir, 'pnpm-workspace.yaml'),
  `packages:
  - 'packages/*'
overrides:
${overrides}
minimumReleaseAgeExclude:
  - '@plone/*'
`,
);
fs.writeFileSync(
  path.join(appDir, '.pnpmfile.cjs'),
  `const settings = require('${pluginDir}/pnpmfile.cjs');
const volto = require('${pluginDir}/catalog.cjs');

module.exports = {
  hooks: {
    updateConfig: (config) =>
      volto.hooks.updateConfig(settings.hooks.updateConfig(config)),
  },
};
`,
);

// 4. Install, build, test and type check the app.
run('pnpm', ['install', '--no-frozen-lockfile'], appDir);
run('pnpm', ['exec', 'i18n'], appDir);
// CI=true makes the build fail on warnings, as in the CI of a project
process.env.CI = 'true';
run('pnpm', ['build'], appDir);
run('pnpm', ['test'], appDir);
// The types of Volto, without `paths` in the app's `tsconfig.json`
run('pnpm', ['exec', 'tsc'], appDir);
// The Playwright helpers of Volto load from the package. `--list` needs no
// browser or backend.
run('pnpm', ['exec', 'playwright', 'test', '--list', 'e2e'], appDir);

// 5. Serve it, and render a page of the backend.
const server = spawn('node', ['build/server.js'], {
  cwd: appDir,
  stdio: 'inherit',
  env: {
    ...process.env,
    NODE_ENV: 'production',
    PORT: port,
    RAZZLE_API_PATH: apiPath,
  },
});

async function render() {
  for (let attempt = 0; attempt < 60; attempt++) {
    try {
      const response = await fetch(`http://localhost:${port}/`, {
        headers: { Accept: 'text/html' },
      });
      return { status: response.status, html: await response.text() };
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 1000));
    }
  }
  throw new Error('The server did not answer');
}

try {
  const { status, html } = await render();
  // The footer that the add-on of the app customizes
  if (status !== 200 || !html.includes('THIN-APP-FOOTER')) {
    console.log(html.slice(0, 3000));
    throw new Error(`The page did not render as expected (status ${status})`);
  }
  console.log(`\nThe app works. It is in ${appDir}`);
} finally {
  server.kill();
}
