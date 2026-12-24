import type { Locator, Page } from '@playwright/test';
import { expect, test } from '../../test';
import { login } from '../../login';
import { setRegistry } from '../../registry';
import { sitePath } from '../../site-path';
import { createGroup, createUser } from '../../users';

const path = sitePath('/controlpanel/usergroupmembership');

const groupsOfMax = (page: Page) =>
  page.locator('.label-options').getByText('teachers');

/** Semantic UI hides the input, so click its wrapper. */
async function check(input: Locator) {
  await input.locator('..').click();
  await expect(input).toBeChecked();
}

test.describe('User group membership control panel', () => {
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
    await page.goto(path);
    const input = page.locator('#source-row-max div.checkbox_cooks input');
    const saved = page.waitForResponse(
      (response) => response.request().method() === 'PATCH',
    );
    await check(input);
    expect((await saved).ok()).toBeTruthy();
    await page.reload();
    await expect(input).toBeChecked();
  });

  test('searches for a user and shows their groups', async ({ page }) => {
    await page.goto(path);
    await page.locator('#user-search-input').fill('fröhlich');
    await expect(page.locator('#source-row-max')).toBeVisible();
    await expect(page.locator('#source-row-bob')).toHaveCount(0);

    await page.locator('#group-search-input').fill('Adm');
    await expect(
      page
        .locator('.label-options')
        .getByText('Administrators', { exact: true }),
    ).toBeVisible();
    await expect(groupsOfMax(page)).toHaveCount(0);

    await check(page.locator('input[name="addJoinedGroups"]').first());
    await expect(groupsOfMax(page)).toBeVisible();
  });

  test('disables the managers group for users who are not managers', async ({
    page,
  }) => {
    await createUser(page, {
      username: 'siteadmin',
      fullname: 'Sven Siteadministrator',
      roles: ['Site Administrator'],
    });
    await login(page, { username: 'siteadmin', password: 'password' });
    await page.goto(path);
    await expect(
      page.locator('#source-row-max div.checkbox_Administrators input'),
    ).toBeDisabled();
  });

  test.describe('with many users and groups', () => {
    test.beforeEach(async ({ page }) => {
      await setRegistry(page, 'plone.many_users', true);
      await setRegistry(page, 'plone.many_groups', true);
      await page.goto(path);
    });

    test('shows no users until searching', async ({ page }) => {
      await expect(page.getByText('Please search for users')).toBeVisible();
      await expect(page.locator('#source-row-max')).toHaveCount(0);
    });

    test('searches for a user, their groups, and the users of a group', async ({
      page,
    }) => {
      const input = page.locator('#user-search-input');
      await input.fill('fröhlich');
      await input.press('Enter');
      await expect(page.locator('#source-row-max')).toBeVisible();
      await check(page.locator('input[name="addJoinedGroups"]').first());
      await expect(groupsOfMax(page)).toBeVisible();

      await page.locator('form.search_users button').first().click();
      const filter = page.locator('#groupfilter-search-input');
      await filter.fill('edit');
      await filter.press('Enter');
      await check(page.locator('input[name="filter_option_editors"]').first());
      await expect(page.locator('#source-row-editor')).toBeVisible();
    });
  });
});
