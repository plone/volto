import type { Page } from '@playwright/test';
import { expect } from '../../test';
import { sitePath } from '../../site-path';

export async function loginThroughForm(page: Page) {
  await page.goto(sitePath('/login'));
  const login = page.getByLabel('Login Name', { exact: true });
  const password = page.getByLabel('Password', { exact: true });
  await login.fill('admin');
  await expect(login).toHaveValue('admin');
  await password.fill('secret');
  await expect(password).toHaveValue('secret');
  await page.getByRole('button', { name: 'Log in', exact: true }).click();
  await expect(page.locator('body')).toHaveClass(/has-toolbar/);
  await expect(page.locator('#toolbar-personal')).toBeVisible();
}

export async function logoutThroughToolbar(page: Page) {
  await expect
    .poll(async () =>
      (await page.context().cookies()).some(
        (cookie) => cookie.name === 'auth_token',
      ),
    )
    .toBe(true);
  await page.getByLabel('Personal tools', { exact: true }).click();
  await page.locator('#toolbar-logout').click();
  await expect
    .poll(async () =>
      (await page.context().cookies()).some(
        (cookie) => cookie.name === 'auth_token',
      ),
    )
    .toBe(false);
  await expect(page.locator('body')).not.toHaveClass(/has-toolbar/);
  await expect(page.locator('#toolbar-personal')).toHaveCount(0);
}
