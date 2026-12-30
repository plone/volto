import { expect, test } from '../../test';
import { login } from '../../login';
import { sitePath } from '../../site-path';

test('installs and uninstalls an add-on', async ({ page }) => {
  await login(page);
  await page.goto(sitePath('/controlpanel/addons'));
  await page
    .locator('.accordion .title')
    .filter({ hasText: 'Session refresh support' })
    .click();
  const button = page.locator('.content.active > div > button');
  await expect(button).toHaveText('Install');
  await button.click();
  await expect(button).toHaveText('Uninstall');
  await button.click();
  await expect(button).toHaveText('Install');
});
