import type { Page } from '@playwright/test';
import { login } from '../../login';
import { sitePath } from '../../site-path';
import { expect, test } from '../../test';
import { fillTitle } from '../../title';

/** Creates a content type, which then shows its fields. */
async function addContentType(page: Page, name: string, description: string) {
  await page.goto(sitePath('/controlpanel/content-types'));
  await page.getByRole('button', { name: 'Add content type' }).click();
  const dialog = page.getByRole('dialog');
  await dialog.locator('input').first().fill(name);
  await dialog.locator('textarea').fill(description);
  await dialog.getByRole('button', { name: 'Create and add fields' }).click();
  await expect(page).toHaveURL(
    sitePath(`/controlpanel/content-types/${name.toLowerCase()}/fields`),
  );
}

test.describe('Content types control panel', () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
  });

  test('Change the name of the Page content type', async ({ page }) => {
    // The old URL goes to the new control panel
    await page.goto(sitePath('/controlpanel/dexterity-types'));
    await expect(page).toHaveURL(sitePath('/controlpanel/content-types'));
    const row = page.getByRole('rowheader').filter({ hasText: 'Document' });
    await row.click();
    await expect(page).toHaveURL(
      sitePath('/controlpanel/content-types/Document/settings'),
    );

    const settings = page.locator('#page-content-types');
    const panel = settings.getByRole('tabpanel');
    await panel.locator('input[type="text"]').first().fill('Page1');
    await panel.locator('textarea').fill('This is Page Content Type');
    await settings.getByRole('button', { name: 'Save', exact: true }).click();
    await expect(page.getByText('Page1 saved')).toBeVisible();

    await page.goto(sitePath('/controlpanel/content-types'));
    await expect(row).toContainText('Page1');
  });

  test('Add a content type with a custom schema', async ({ page }) => {
    await addContentType(page, 'Bike', 'Bike content-type');
    await page
      .locator(
        `.toolbar a[href="${sitePath('/controlpanel/dexterity-types/bike/schema')}"]`,
      )
      .click();
    await expect(page.locator('#page-controlpanel-schema')).toContainText(
      'Bike Schema',
    );

    const modal = page.locator('.modal');
    const saveModal = async () => {
      await modal.getByRole('button', { name: 'Save' }).click();
      await expect(modal).toHaveCount(0);
    };

    // Add a field
    await page.locator('#addfield').click();
    await modal.locator('#field-factory .react-select__control').click();
    await page
      .locator('.react-select__option')
      .getByText('Choice', { exact: true })
      .click();
    await modal.locator('#field-title').fill('Color');
    await saveModal();

    // Add a fieldset
    await page.locator('.tabular.menu .item-add button').click();
    await modal.locator('#field-title').fill('Specifications');
    await modal.locator('#field-id').fill('specifications');
    await saveModal();

    // Move the field to the fieldset, and give it values
    await page
      .locator('[data-rbd-draggable-id="color"] .toolbar')
      .getByRole('button', { name: 'Edit' })
      .click();
    await modal.locator('.react-select__control').first().click();
    await page
      .locator('.react-select__option')
      .getByText('Specifications', { exact: true })
      .click();
    await modal.locator('#field-values').fill('Blue\nRed\nGreen');
    await modal.locator('label[for="field-required"]').click();
    await saveModal();

    const saved = page.waitForResponse(
      (response) =>
        response.request().method() === 'PUT' &&
        response.url().includes('/@types/bike'),
    );
    await page.locator('#toolbar-save').click();
    expect((await saved).ok()).toBe(true);

    // Add a bike
    await page.goto(sitePath('/'));
    await page.locator('#toolbar-add').click();
    await page.locator('#toolbar-add-bike').click();
    await page.locator('input[name="title"]').fill('Kona');
    await page
      .locator('.formtabs')
      .getByRole('button', { name: 'Specifications' })
      .click();
    await page
      .locator('#field-color')
      .locator('.react-select__control')
      .click();
    await page
      .locator('.react-select__option')
      .getByText('Green', { exact: true })
      .click();
    await page.locator('#toolbar-save').click();
    await expect(page).toHaveURL(sitePath('/kona'));
    await expect(page.locator('#view')).toContainText('Kona');
    await expect(page.locator('#view')).toContainText('Green');
  });

  test('Change the initial blocks of a content type', async ({ page }) => {
    await addContentType(page, 'Book', 'A book content-type');
    await page.goto(sitePath('/controlpanel/dexterity-types/book/layout'));
    const layout = page.locator('#page-controlpanel-layout');
    await expect(layout).toContainText('Can not edit Layout for Book');
    // Enable the blocks
    await layout.getByRole('button').click();

    const placeholder = page.locator('#sidebar #field-placeholder');
    await page
      .locator('#sidebar .formtabs')
      .getByText('Settings', { exact: true })
      .click();
    await page.locator('.block.title[role="presentation"]').click();
    await placeholder.fill('Book title');
    await page.locator('label[for="field-required"]').click();
    await page.locator('label[for="field-fixed"]').click();

    const text = page.locator('.block.slate [contenteditable="true"]').first();
    await text.click();
    await placeholder.fill('About this book');
    await page.locator('label[for="field-fixed"]').click();
    await text.click();
    await text.press('Enter');

    await page.getByRole('button', { name: 'Add block' }).click();
    await page.locator('.blocks-chooser .mostUsed .button.image').click();
    await expect(page.locator('.block-editor-image')).toBeVisible();
    await placeholder.fill('Book cover image');
    const saved = page.waitForResponse(
      (response) =>
        ['PATCH', 'PUT'].includes(response.request().method()) &&
        response.url().includes('/book'),
    );
    await page.locator('#toolbar-save').click();
    expect((await saved).ok()).toBe(true);

    // The new book starts with those blocks
    await page.goto(sitePath('/'));
    await page.locator('#toolbar-add').click();
    await page.locator('#toolbar-add-book').click();
    await expect(page.locator('.block-editor-title')).toContainText(
      'Book title',
    );
    await expect(page.locator('.block.slate').first()).toContainText(
      'About this book',
    );
    const image = page.locator('.block-editor-image');
    await image.getByLabel('Enter a URL to an image', { exact: true }).click();
    await expect(image.getByPlaceholder('Book cover image')).toBeVisible();
    await fillTitle(page.locator('#page-add'), 'My first book');
    await page.locator('#toolbar-save').click();
    await expect(page).toHaveURL(sitePath('/my-first-book'));
    await expect(page.locator('#view')).toContainText('My first book');
  });
});
