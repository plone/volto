import type { Page } from '@playwright/test';
import { expect, test } from '../../test';
import { login } from '../../login';
import { setRegistry } from '../../registry';
import { sitePath } from '../../site-path';
import { createGroup } from '../../users';

const path = sitePath('/controlpanel/users-groups/groups');

async function addGroup(page: Page) {
  await page.getByRole('button', { name: 'Add group' }).click();
  const dialog = page.getByRole('dialog', { name: 'Add group' });
  await dialog.getByRole('textbox', { name: 'Title' }).fill('Demo title');
  await dialog.getByRole('textbox', { name: 'Group id' }).fill('uniquename');
  await dialog.getByRole('textbox', { name: 'Description' }).fill('Demo group');
  await dialog.getByRole('textbox', { name: 'Email' }).fill('test@gmail.com');
  await dialog.getByRole('button', { name: 'Create group' }).click();
}

const groupRow = (page: Page, name: string) =>
  page
    .getByRole('row')
    .filter({ has: page.getByRole('rowheader', { name, exact: true }) });

test.describe('Groups control panel', () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
  });

  test('adds a group', async ({ page }) => {
    // The old URL goes to the new control panel
    await page.goto(sitePath('/controlpanel/groups'));
    await expect(page).toHaveURL(path);
    await addGroup(page);
    await expect(groupRow(page, 'Demo title uniquename')).toBeVisible();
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
    await page.goto(path);
    await addGroup(page);
    await page.getByText('Details', { exact: true }).click();
    await expect(page.getByText('Error from backend.')).toBeVisible();
  });

  test('deletes a group', async ({ page }) => {
    await page.goto(path);
    const row = groupRow(page, 'Administrators');
    await row
      .getByRole('button', { name: 'Actions for Administrators' })
      .click();
    await page.getByRole('menuitem', { name: 'Delete' }).click();
    await page
      .getByRole('alertdialog')
      .getByRole('button', { name: 'Delete group' })
      .click();
    await expect(row).toHaveCount(0);
    await page.reload();
    await expect(groupRow(page, 'Reviewers')).toBeVisible();
    await expect(row).toHaveCount(0);
  });

  test('updates the roles of a group', async ({ page }) => {
    await page.goto(`${path}/Reviewers`);
    const sheet = page.getByRole('dialog');
    const role = sheet.getByRole('checkbox', { name: 'Contributor' });
    await expect(role).not.toBeChecked();
    await sheet.getByText('Contributor', { exact: true }).click();
    await sheet.getByRole('button', { name: 'Save', exact: true }).click();
    await expect(page.getByText('Reviewers saved')).toBeVisible();

    await page.reload();
    await expect(role).toBeChecked();
  });

  test('lists no groups until searching when the site has many', async ({
    page,
  }) => {
    await setRegistry(page, 'plone.many_groups', true);
    await createGroup(page, { groupname: 'editors' });
    await page.goto(path);
    const search = page.getByRole('searchbox', { name: 'Search' });
    await expect(search).toBeVisible();
    await expect(groupRow(page, 'Administrators')).toHaveCount(0);

    await search.fill('editors');
    await search.press('Enter');
    await expect(groupRow(page, 'editors')).toBeVisible();
    await expect(groupRow(page, 'Administrators')).toHaveCount(0);
  });
});
