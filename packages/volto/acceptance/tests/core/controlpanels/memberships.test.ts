import type { Page } from '@playwright/test';
import { expect, test } from '../../test';
import { login } from '../../login';
import { setRegistry } from '../../registry';
import { sitePath } from '../../site-path';
import { createGroup, createUser } from '../../users';

const path = sitePath('/controlpanel/users-groups/memberships');

const membership = (page: Page, user: string, group: string) =>
  page
    .getByRole('grid', { name: 'Memberships' })
    .getByRole('checkbox', { name: `${user}, ${group}` });

const userRow = (page: Page, name: string) =>
  page
    .getByRole('grid', { name: 'Memberships' })
    .getByRole('rowheader', { name });

test.describe('Memberships of the users and groups control panel', () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
    await createUser(page, { username: 'bob', fullname: 'Bob Dabolina' });
    await createUser(page, { username: 'editor', fullname: 'Peet Editor' });
    await createUser(page, { username: 'max', fullname: 'Max Fröhlich' });
    await createGroup(page, { groupname: 'teachers', users: ['max'] });
    await createGroup(page, { groupname: 'editors', users: ['editor'] });
    await createGroup(page, { groupname: 'cooks' });
  });

  test('adds a user to a group', async ({ page }) => {
    // The old URL goes to the new control panel
    await page.goto(sitePath('/controlpanel/usergroupmembership'));
    await expect(page).toHaveURL(path);
    const cooks = membership(page, 'Max Fröhlich', 'cooks');
    await expect(cooks).not.toBeChecked();
    const saved = page.waitForResponse(
      (response) => response.request().method() === 'PATCH',
    );
    await cooks.click({ force: true });
    expect((await saved).ok()).toBeTruthy();
    await page.reload();
    await expect(cooks).toBeChecked();
    await expect(membership(page, 'Max Fröhlich', 'teachers')).toBeChecked();
  });

  test('searches for users and groups', async ({ page }) => {
    await page.goto(path);
    await expect(userRow(page, 'Bob Dabolina')).toBeVisible();
    await page.getByRole('searchbox', { name: 'Search users' }).fill('fröhl');
    await expect(userRow(page, 'Bob Dabolina')).toHaveCount(0);
    await expect(userRow(page, 'Max Fröhlich')).toBeVisible();

    await page.getByRole('searchbox', { name: 'Search groups' }).fill('Adm');
    await expect(membership(page, 'Max Fröhlich', 'teachers')).toHaveCount(0);
    await expect(
      membership(page, 'Max Fröhlich', 'Administrators').first(),
    ).toBeAttached();
  });

  test('shows the users of a group', async ({ page }) => {
    await page.goto(path);
    await page
      .getByRole('listbox', { name: 'Filter users by group' })
      .getByRole('option', { name: /^editors/ })
      .click();
    await expect(userRow(page, 'Bob Dabolina')).toHaveCount(0);
    await expect(userRow(page, 'Peet Editor')).toBeVisible();
  });

  test('locks the managers group for users who are not managers', async ({
    page,
  }) => {
    await createUser(page, {
      username: 'siteadmin',
      fullname: 'Sven Siteadministrator',
      roles: ['Site Administrator'],
    });
    await login(page, { username: 'siteadmin', password: 'password' });
    await page.goto(path);
    const administrators = page
      .getByRole('checkbox', { name: 'Max Fröhlich, Administrators' })
      .first();
    await expect(administrators).toBeAttached();
    let changes = 0;
    page.on('request', (request) => {
      if (request.method() === 'PATCH') changes += 1;
    });
    await administrators.click({ force: true });
    await expect(administrators).not.toBeChecked();
    expect(changes).toBe(0);
  });

  test('shows no users until searching when the site has many', async ({
    page,
  }) => {
    await setRegistry(page, 'plone.many_users', true);
    await setRegistry(page, 'plone.many_groups', true);
    await page.goto(path);
    const search = page.getByRole('searchbox', { name: 'Search users' });
    await expect(search).toBeVisible();
    await expect(userRow(page, 'Max Fröhlich')).toHaveCount(0);

    await search.fill('fröhlich');
    await search.press('Enter');
    await expect(userRow(page, 'Max Fröhlich')).toBeVisible();
  });
});
