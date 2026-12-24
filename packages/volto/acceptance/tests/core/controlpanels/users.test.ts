import type { Page } from '@playwright/test';
import { expect, test } from '../../test';
import { login } from '../../login';
import { setRegistry } from '../../registry';
import { sitePath } from '../../site-path';
import { createUser } from '../../users';

async function search(page: Page, text: string) {
  await page.locator('#user-search-input').fill(text);
  await page.locator('#user-search-input').press('Enter');
}

async function addUser(page: Page) {
  await page.locator('#toolbar-add').click();
  const dialog = page.getByRole('dialog');
  await dialog.locator('#field-username').fill('iFlameing');
  await dialog.locator('#field-fullname').fill('Alok Kumar');
  await dialog.locator('#field-email').fill('info@example.com');
  await dialog.locator('#field-password').fill('test@test');
  await dialog.getByRole('button', { name: 'Save', exact: true }).click();
}

const fullname = (page: Page, name: string) =>
  page.locator('td.fullname').getByText(name, { exact: true });

async function chooseAction(page: Page, name: string, action: string) {
  const row = page.getByRole('row').filter({ has: fullname(page, name) });
  await row.getByRole('listbox').click();
  await row.locator(`#${action}-user-button`).click();
}

test.describe('Users control panel', () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
  });

  test('adds a user', async ({ page }) => {
    await page.goto(sitePath('/controlpanel/users'));
    await addUser(page);
    await search(page, 'i');
    await expect(fullname(page, 'Alok Kumar (iFlameing)')).toBeVisible();
  });

  test('shows the error of the backend when adding a user fails', async ({
    page,
  }) => {
    await page.route('**/@users', (route) =>
      route.request().method() === 'POST'
        ? route.fulfill({
            status: 400,
            json: { error: { message: 'Error from backend.' } },
          })
        : route.fallback(),
    );
    await page.goto(sitePath('/controlpanel/users'));
    await addUser(page);
    await expect(page.getByText('Error from backend.')).toBeVisible();
  });

  test('edits and deletes a user', async ({ page }) => {
    await page.goto(sitePath('/controlpanel/users'));
    await addUser(page);

    await chooseAction(page, 'Alok Kumar (iFlameing)', 'edit');
    const dialog = page.getByRole('dialog');
    await expect(dialog.locator('.header').first()).toContainText(
      'Update User',
    );
    await dialog.locator('#field-fullname').fill('Ion Lizarazu');
    await dialog.getByRole('button', { name: 'Save', exact: true }).click();
    await search(page, 'Ion');
    await expect(page.locator('td.fullname')).toHaveText([
      'Ion Lizarazu (iFlameing)',
    ]);

    await chooseAction(page, 'Ion Lizarazu (iFlameing)', 'delete');
    await expect(page.getByText('Delete User')).toBeVisible();
    await page.getByRole('button', { name: 'OK', exact: true }).click();
    await expect(fullname(page, 'Ion Lizarazu (iFlameing)')).toHaveCount(0);
    await page.reload();
    await expect(page.locator('td.fullname').first()).toBeVisible();
    await expect(fullname(page, 'Ion Lizarazu (iFlameing)')).toHaveCount(0);
  });

  test('updates the roles of a user', async ({ page }) => {
    await createUser(page, {
      username: 'max',
      fullname: 'Max',
      roles: ['Member'],
    });
    await page.goto(sitePath('/controlpanel/users'));
    const checkbox = page
      .getByRole('row')
      .filter({ has: fullname(page, 'Max (max)') })
      .locator('div.checkbox')
      .first();
    await expect(checkbox).not.toHaveClass(/checked/);
    await checkbox.click();
    await expect(checkbox).toHaveClass(/checked/);
    const saved = page.waitForResponse(
      (response) =>
        response.request().method() === 'PATCH' &&
        new URL(response.url()).pathname.endsWith('/@users/max'),
    );
    await page.locator('#toolbar-save').click();
    expect((await saved).ok()).toBeTruthy();

    await page.reload();
    await expect(checkbox).toHaveClass(/checked/);
  });

  test('lists no users until searching when the site has many', async ({
    page,
  }) => {
    await setRegistry(page, 'plone.many_users', true);
    await createUser(page, { username: 'editor', fullname: 'Peet Editor' });
    await page.goto(sitePath('/controlpanel/users'));
    await expect(page.locator('#user-search-input')).toBeVisible();
    await expect(page.locator('td.fullname')).toHaveCount(0);

    await search(page, 'editor');
    await expect(page.locator('td.fullname')).toHaveText([
      'Peet Editor (editor)',
    ]);
  });
});
