import type { Page } from '@playwright/test';
import { expect, test } from '../../test';
import { login } from '../../login';
import { setRegistry } from '../../registry';
import { sitePath } from '../../site-path';
import { createUser } from '../../users';

const path = sitePath('/controlpanel/users-groups/users');

const userRow = (page: Page, name: string | RegExp) =>
  page
    .getByRole('row')
    .filter({ has: page.getByRole('rowheader', { name, exact: true }) });

async function addUser(page: Page) {
  await page.getByRole('button', { name: 'Add user' }).click();
  const dialog = page.getByRole('dialog', { name: 'Add user' });
  await dialog.getByRole('textbox', { name: 'Email' }).fill('info@example.com');
  await dialog.getByRole('textbox', { name: 'Username' }).fill('iFlameing');
  await dialog.getByRole('textbox', { name: 'Full name' }).fill('Alok Kumar');
  await dialog.getByText('Set the password now', { exact: true }).click();
  for (const input of await dialog.locator('input[type="password"]').all()) {
    await input.fill('test@test');
  }
  await dialog.getByRole('button', { name: 'Create user' }).click();
}

test.describe('Users control panel', () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
  });

  test('adds a user', async ({ page }) => {
    // The old URL goes to the new control panel
    await page.goto(sitePath('/controlpanel/users'));
    await expect(page).toHaveURL(path);
    await addUser(page);
    await expect(userRow(page, /^Alok Kumar .*iFlameing$/)).toBeVisible();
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
    await page.goto(path);
    await addUser(page);
    await page.getByText('Details', { exact: true }).click();
    await expect(page.getByText('Error from backend.')).toBeVisible();
  });

  test('edits and deletes a user', async ({ page }) => {
    await createUser(page, { username: 'max', fullname: 'Max' });
    await page.goto(path);
    await userRow(page, 'Max max').getByRole('rowheader').click();
    await expect(page).toHaveURL(`${path}/max`);

    const sheet = page.getByRole('dialog');
    await sheet.getByRole('textbox', { name: 'Full name' }).fill('Maximilian');
    await sheet.getByRole('button', { name: 'Save', exact: true }).click();
    await expect(page.getByText('Max saved')).toBeVisible();
    await sheet.getByRole('button', { name: 'Close' }).click();

    const row = userRow(page, 'Maximilian max');
    await row.getByRole('button', { name: 'Actions for Maximilian' }).click();
    await page.getByRole('menuitem', { name: 'Delete' }).click();
    await page
      .getByRole('alertdialog')
      .getByRole('button', { name: 'Delete user' })
      .click();
    await expect(row).toHaveCount(0);
    await page.reload();
    await expect(page.getByRole('rowheader').first()).toBeVisible();
    await expect(row).toHaveCount(0);
  });

  test('updates the roles of a user', async ({ page }) => {
    await createUser(page, {
      username: 'max',
      fullname: 'Max',
      roles: ['Member'],
    });
    await page.goto(`${path}/max`);
    const sheet = page.getByRole('dialog');
    const role = sheet.getByRole('checkbox', { name: 'Contributor' });
    await expect(role).not.toBeChecked();
    await sheet.getByText('Contributor', { exact: true }).click();
    await sheet.getByRole('button', { name: 'Save', exact: true }).click();
    await expect(page.getByText('Max saved')).toBeVisible();

    await page.reload();
    await expect(role).toBeChecked();
  });

  test('imports users from a CSV file', async ({ page }) => {
    await page.goto(path);
    await page.getByRole('button', { name: 'Import users' }).click();
    await page.locator('input[type="file"]').setInputFiles({
      name: 'users.csv',
      mimeType: 'text/csv',
      buffer: Buffer.from(
        'username,fullname,email,password,roles,groups\n' +
          'zoe,Zoe,zoe@example.com,password12,Member,Reviewers\n',
      ),
    });
    await page.getByRole('button', { name: 'Create 1 user' }).click();
    await expect(
      page.getByRole('dialog', { name: '1 user created' }),
    ).toBeVisible();

    await page.goto(path);
    await expect(userRow(page, 'Zoe zoe')).toContainText('Reviewers');
  });

  test('lists no users until searching when the site has many', async ({
    page,
  }) => {
    await setRegistry(page, 'plone.many_users', true);
    await createUser(page, { username: 'editor', fullname: 'Peet Editor' });
    await page.goto(path);
    const search = page.getByRole('searchbox', { name: 'Search' });
    await expect(search).toBeVisible();
    await expect(userRow(page, 'Peet Editor editor')).toHaveCount(0);

    await search.fill('editor');
    await search.press('Enter');
    await expect(userRow(page, 'Peet Editor editor')).toBeVisible();
  });

  test('is only for administrators', async ({ page }) => {
    await createUser(page, { username: 'editor', fullname: 'Peet Editor' });
    await login(page, { username: 'editor', password: 'password' });
    await page.goto(path);
    await expect(
      page.getByRole('heading', { name: 'Unauthorized' }),
    ).toBeVisible();
  });
});
