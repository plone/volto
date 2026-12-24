import { expect, test } from '../../test';
import { sitePath } from '../../site-path';
import { openBlockEditor } from './editor';

test.describe('Title Block Tests', () => {
  test.beforeEach(async ({ page }) => {
    await openBlockEditor(page);
  });

  test('No border in input', async ({ page }) => {
    const title = page.locator('.block-editor-title [role=textbox]');
    await title.click();
    await expect(title).toBeFocused();
    await expect(title).toHaveCSS('outline-style', 'none');
  });

  test('Title block has focus when editing the page a second time', async ({
    page,
  }) => {
    const title = page.locator('.block-editor-title [role=textbox]');
    await expect(title).toBeFocused();
    // Volto loads the content again, and a form that opens before that ends
    // loses the focus.
    const reloaded = page.waitForResponse(
      (response) =>
        response.request().method() === 'GET' &&
        /\/\+\+api\+\+\/my-page(\?|$)/.test(response.url()),
    );
    await page.locator('#toolbar').getByLabel('Cancel').click();
    await reloaded;
    await expect(page).toHaveURL(sitePath('/my-page'));
    await expect(page.locator('#page-document h1')).toHaveText('My Page');
    await page.getByRole('link', { name: 'Edit', exact: true }).click();
    await expect(title).toBeFocused();
    await title.press('Enter');
    await expect(title).not.toBeFocused();
  });
});
