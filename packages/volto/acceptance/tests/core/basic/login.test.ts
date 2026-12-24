import { expect, test } from '../../test';
import { sitePath } from '../../site-path';
import { loginThroughForm } from './auth';

test.describe('Login Tests', () => {
  test('as a registered user I can log in', async ({ page }) => {
    await loginThroughForm(page);
  });

  test('shows an error when logging in with wrong credentials', async ({
    page,
  }) => {
    await page.goto(sitePath('/login'));
    await page.getByLabel('Login Name', { exact: true }).fill('wrong-user');
    await page.getByLabel('Password', { exact: true }).fill('wrong-password');
    const submit = page.locator('#login-form-submit');
    await submit.click();
    await expect(
      page.locator('.toast-inner-content h4', { hasText: 'Login Failed' }),
    ).toBeVisible();
    await expect(submit).not.toHaveClass(/loading/);
  });
});
