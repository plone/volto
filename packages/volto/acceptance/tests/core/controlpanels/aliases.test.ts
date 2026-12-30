import { expect, test } from '../../test';
import { createContent } from '../../content';
import { login } from '../../login';
import { sitePath } from '../../site-path';

test.describe('URL management control panel', () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
    await createContent(page, {
      contentType: 'Document',
      contentId: 'my-page',
      contentTitle: 'My Page',
    });
    await page.goto(sitePath('/controlpanel/aliases'));
    await page.locator('#add-alt-url').click();
    await page.locator('#field-altUrlPath').fill('/alturl');
    await page.locator('#field-targetUrlPath').fill('/my-page');
    await page.getByRole('button', { name: 'Save', exact: true }).click();
    await expect(page.locator('.toast-inner-content')).toContainText(
      'Alias has been added',
    );
    await expect(page.getByRole('cell', { name: '/alturl' })).toBeVisible();
  });

  test('redirects a new alias to its target', async ({ page }) => {
    await page.goto(sitePath('/alturl'));
    await expect(page).toHaveURL(sitePath('/my-page'));
  });

  test('edits an alias', async ({ page }) => {
    await page.goto(sitePath('/controlpanel/aliases'));
    await page.getByRole('button', { name: 'Edit Alternative URL' }).click();
    await page.locator('#field-altUrlPath').fill('/alturl2');
    await page.locator('#field-targetUrlPath').fill('/my-page');
    await page.getByRole('button', { name: 'Save', exact: true }).click();
    await expect(page.locator('.toast-inner-content')).toContainText(
      'Alias has been added',
    );
    await expect(page.getByRole('cell', { name: '/alturl2' })).toBeVisible();
  });

  test('removes an alias', async ({ page }) => {
    await page.goto(sitePath('/controlpanel/aliases'));
    await page
      .locator('.ui.checkbox', {
        has: page.locator('input[type="checkbox"][value="/alturl"]'),
      })
      .click();
    await page.locator('#remove-alt-urls').click();
    await expect(page.locator('.toast-inner-content')).toContainText(
      'Aliases have been removed',
    );
    await expect(page.getByRole('cell', { name: '/alturl' })).toHaveCount(0);
  });
});
