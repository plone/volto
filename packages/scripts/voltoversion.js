import { readFileSync } from 'node:fs';
import { Plugin } from 'release-it';

const VOLTO_PACKAGE_JSON = new URL('../volto/package.json', import.meta.url);

/**
 * Releases a package with the current version of Volto, without asking for it.
 * Release Volto first.
 */
class VoltoVersionReleaseItPlugin extends Plugin {
  // `release-it` uses the first version that a plugin returns, and asks its
  // external plugins, such as this one, before its own.
  getIncrementedVersionCI({ latestVersion }) {
    const { version } = JSON.parse(readFileSync(VOLTO_PACKAGE_JSON, 'utf8'));

    if (version === latestVersion) {
      throw new Error(
        `Version ${version} already matches the version of Volto. Release Volto first.`,
      );
    }

    return version;
  }
}

export default VoltoVersionReleaseItPlugin;
