import type { Page } from '@playwright/test';
import { expect, test } from '../../test';
import { login } from '../../login';
import { setRegistry } from '../../registry';
import { sitePath } from '../../site-path';
import { createGroup } from '../../users';

async function search(page: Page, text: string) {
  await page.locator('#group-search-input').fill(text);
  await page.locator('#group-search-input').press('Enter');
}

async function addGroup(page: Page) {
  await page.locator('#toolbar-add').click();
  const dialog = page.getByRole('dialog');
  await dialog.locator('#field-title').fill('demo-title');
  await dialog.locator('#field-description').fill('Demo group');
  await dialog.locator('#field-groupname').fill('uniquename');
  await dialog.locator('#field-email').fill('test@gmail.com');
  await dialog.getByRole('button', { name: 'Save', exact: true }).click();
}

const groupRow = (page: Page, name: string) =>
  page
    .getByRole('row')
    .filter({ has: page.getByRole('cell', { name, exact: true }) });

test.describe('Groups control panel', () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
  });

  test('adds a group', async ({ page }) => {
    await page.goto(sitePath('/controlpanel/groups'));
    await addGroup(page);
    await expect(groupRow(page, 'uniquename')).toBeVisible();
  });

  test('shows the error of the backend when adding a group fails', async ({
    page,
  }) => {
    await page.route('**/@groups', (route) =>
      route.request().method() === 'POST'
        ? route.fulfill({
            status: 400,
            json: { message: 'Error from backend.' },
          })
        : route.fallback(),
    );
    await page.goto(sitePath('/controlpanel/groups'));
    await addGroup(page);
    await expect(page.getByText('Error from backend.')).toBeVisible();
  });

  test('deletes a group', async ({ page }) => {
    await page.goto(sitePath('/controlpanel/groups'));
    const row = groupRow(page, 'Administrators');
    await row.getByRole('listbox').click();
    await row.getByRole('option').first().click();
    await expect(page.getByText('Delete Group')).toBeVisible();
    await page.getByRole('button', { name: 'OK', exact: true }).click();
    await expect(row).toHaveCount(0);
    await page.reload();
    await expect(groupRow(page, 'Reviewers')).toBeVisible();
    await expect(row).toHaveCount(0);
  });

  test('updates the roles of a group', async ({ page }) => {
    await page.goto(sitePath('/controlpanel/groups'));
    const checkbox = groupRow(page, 'Administrators')
      .locator('div.checkbox')
      .first();
    await expect(checkbox).not.toHaveClass(/checked/);
    await checkbox.click();
    const saved = page.waitForResponse(
      (response) =>
        response.request().method() === 'PATCH' &&
        new URL(response.url()).pathname.endsWith('/@groups/Administrators'),
    );
    await page.locator('#toolbar-save').click();
    expect((await saved).ok()).toBeTruthy();

    await page.reload();
    await expect(checkbox).toHaveClass(/checked/);
  });

  test('lists no groups until searching when the site has many', async ({
    page,
  }) => {
    await setRegistry(page, 'plone.many_groups', true);
    await createGroup(page, { groupname: 'editors' });
    await page.goto(sitePath('/controlpanel/groups'));
    await expect(page.locator('#group-search-input')).toBeVisible();
    await expect(groupRow(page, 'Administrators')).toHaveCount(0);

    await search(page, 'editors');
    await expect(groupRow(page, 'editors')).toBeVisible();
    await expect(groupRow(page, 'Administrators')).toHaveCount(0);
  });
});
