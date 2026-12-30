import { createRequire } from 'module';
import fs from 'fs';
import path from 'path';

// pnpm installs a copy of a package for each combination of its peer
// dependencies, optional ones included. `esbuild` and `svgo` are optional peers
// of what webpack uses, so Volto and Razzle must declare the same version of
// both. If not, Volto gets the loader of one copy of `mini-css-extract-plugin`
// and the plugin of the other, and the build fails.
describe('webpack', () => {
  const volto = path.resolve(__dirname, '..');
  const razzle = fs.realpathSync(
    path.join(volto, 'node_modules/@plone/razzle'),
  );

  it.each(['webpack', 'mini-css-extract-plugin'])(
    'has a single copy of %s for Volto and Razzle',
    (name) => {
      const resolveFrom = (folder) =>
        fs.realpathSync(
          createRequire(path.join(folder, 'package.json')).resolve(name),
        );

      expect(resolveFrom(razzle)).toBe(resolveFrom(volto));
    },
  );
});
