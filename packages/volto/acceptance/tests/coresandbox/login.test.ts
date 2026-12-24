import { expect, test } from '../test';
import { sitePath } from '../site-path';

test('goes to the site root after logging in at another login route', async ({
  page,
}) => {
  await page.goto(sitePath('/fallback_login'));
  await page.locator('#login').fill('admin');
  await page.locator('#password').fill('secret');
  await page.locator('#login-form-submit').click();
  await expect(page.locator('body')).toHaveClass(/has-toolbar/);
  await expect(page).toHaveURL(sitePath('/'));
});
