import type { Page } from '@playwright/test';
import { expect, test } from '../../test';
import { login } from '../../login';
import { navigate } from '../../navigate';
import { sitePath } from '../../site-path';
import {
  siteUpgraded,
  systemNeedsUpgrade,
  upgradeDone,
  upgradeDryRun,
  upgradeNeeded,
} from './upgrade-responses';

const area = (page: Page) => page.locator('.content-area');

test.describe('Site upgrade', () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
    await page.route('**/@system', (route) =>
      route.fulfill({ json: systemNeedsUpgrade }),
    );
    let upgraded = false;
    await page.route('**/@upgrade', (route) => {
      const request = route.request();
      if (request.method() === 'GET')
        return route.fulfill({ json: upgraded ? siteUpgraded : upgradeNeeded });
      if (request.postDataJSON().dry_run)
        return route.fulfill({ json: upgradeDryRun });
      upgraded = true;
      return route.fulfill({ json: upgradeDone });
    });
    await page.goto(sitePath('/'));
    await navigate(page, '/controlpanel');
    await page.getByText('Please continue with the upgrade.').click();
    await expect(area(page)).toContainText(
      'The site configuration is outdated and needs to be upgraded.',
    );
  });

  test('can be tried without saving the changes', async ({ page }) => {
    await page.getByText('Dry run mode').click();
    await page.getByRole('button', { name: 'Upgrade', exact: true }).click();
    await expect(page.locator('.toast-inner-content')).toContainText(
      'Dry run selected, transaction aborted.',
    );
  });

  test('upgrades the site', async ({ page }) => {
    await page.getByRole('button', { name: 'Upgrade', exact: true }).click();
    await expect(area(page)).toContainText('Your site is up to date.');
  });
});
