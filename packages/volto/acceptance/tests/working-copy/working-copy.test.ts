import type { Page } from '@playwright/test';
import { expect, test } from '../test';
import { save } from '../blocks';
import { createContent } from '../content';
import { login } from '../login';
import { sitePath } from '../site-path';
import { fillTitle } from '../title';

const alert = (page: Page) => page.locator('.Toastify').getByRole('alert');

async function openMoreMenu(page: Page) {
  // The menu reloads the content when it opens. A working copy that is applied
  // or removed before that request ends answers it with a 404.
  const reloaded = page.waitForResponse(
    (response) =>
      response.request().method() === 'GET' &&
      new URL(response.url()).searchParams.has('expand'),
  );
  await page.locator('#toolbar-more').click();
  await expect(page.locator('.menu-more')).toBeVisible();
  await reloaded;
}

async function createWorkingCopy(page: Page) {
  await openMoreMenu(page);
  await page.getByLabel('Create working copy').click();
  await expect(page).toHaveURL(sitePath('/working_copy_of_document'));
  await expect(alert(page)).toContainText('This is a working copy of');
}

async function editTitle(page: Page, title: string) {
  await page.getByRole('link', { name: 'Edit', exact: true }).click();
  await fillTitle(page.locator('.content-area'), title);
  await save(page);
  await expect(page.locator('h1.documentFirstHeading')).toHaveText(title);
}

test.describe('Working copy', () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
    await createContent(page, {
      contentType: 'Document',
      contentId: 'document',
      contentTitle: 'Test document',
    });
    await page.goto(sitePath('/document'));
  });

  test('creates a working copy', async ({ page }) => {
    await createWorkingCopy(page);
    await expect(alert(page).locator('.toast-inner-content a')).toHaveAttribute(
      'href',
      sitePath('/document'),
    );

    await openMoreMenu(page);
    await expect(page.getByLabel('Apply working copy')).toBeVisible();
    await expect(page.getByLabel('Remove working copy')).toBeVisible();
  });

  test('links the baseline and the working copy to each other', async ({
    page,
  }) => {
    await createWorkingCopy(page);
    await alert(page).locator('.toast-inner-content a').click();

    await expect(page).toHaveURL(sitePath('/document'));
    await expect(alert(page)).toContainText(
      'This has an ongoing working copy in',
    );
    await expect(alert(page).locator('.toast-inner-content a')).toHaveAttribute(
      'href',
      sitePath('/working_copy_of_document'),
    );

    await openMoreMenu(page);
    await expect(page.getByText('View working copy')).toBeVisible();
  });

  test('offers to create a working copy of the site root', async ({ page }) => {
    await page.goto(sitePath('/'));
    await openMoreMenu(page);
    await expect(page.locator('.menu-more')).toContainText(
      'Create working copy',
    );
  });

  test('applies the changes to the baseline', async ({ page }) => {
    await createWorkingCopy(page);
    await editTitle(page, 'New title');

    await openMoreMenu(page);
    await page.getByLabel('Apply working copy').click();

    await expect(page).toHaveURL(sitePath('/document'));
    await expect(page.locator('h1.documentFirstHeading')).toHaveText(
      'New title',
    );
    await expect(page.getByText('Changes applied')).toBeVisible();

    await openMoreMenu(page);
    await expect(page.getByLabel('Create working copy')).toBeVisible();
  });

  test('does not offer to apply the changes from the baseline', async ({
    page,
  }) => {
    await createWorkingCopy(page);
    await editTitle(page, 'New title');

    await page.goto(sitePath('/document'));
    await openMoreMenu(page);
    await expect(page.locator('.menu-more')).toContainText('View working copy');
    await expect(page.locator('.menu-more')).not.toContainText(
      'Apply working copy',
    );
  });

  test('discards the changes', async ({ page }) => {
    await createWorkingCopy(page);
    await editTitle(page, 'New title');

    await openMoreMenu(page);
    await page.getByLabel('Remove working copy').click();

    await expect(page).toHaveURL(sitePath('/document'));
    await expect(page.locator('h1.documentFirstHeading')).toHaveText(
      'Test document',
    );
    await expect(
      page.getByText('The working copy was discarded'),
    ).toBeVisible();

    await openMoreMenu(page);
    await expect(page.getByLabel('Create working copy')).toBeVisible();
  });
});
