import type { Page } from '@playwright/test';
import { expect, test } from '../test';
import { save } from '../blocks';
import { createContent } from '../content';
import { login } from '../login';
import { sitePath } from '../site-path';
import { fillTitle } from '../title';

/** Translates the English document to Italian, next to the original. */
async function translateToItalian(page: Page) {
  await page.locator('#toolbar-add').click();
  await page.getByText('Translate to italiano').click();
  await expect(page).toHaveURL(sitePath('/it/add?type=Document'));

  await expect(
    page.locator('.content-area').getByText('Test document'),
  ).toBeVisible();
  await expect(page.getByText('Traduci in Italiano')).toBeVisible();

  const translation = page.locator('.new-translation');
  await fillTitle(translation, 'My IT page');
  const editor = translation
    .locator('.slate-editor [contenteditable=true]')
    .last();
  await editor.click();
  await editor.pressSequentially('This is the italian text');
  await expect(editor).toHaveText('This is the italian text');
  await editor.press('Enter');
  await expect(translation.locator('.block-editor-slate')).toHaveCount(2);
  await translation.locator('button.block-add-button').click();
  await page
    .locator('.blocks-chooser .mostUsed .button.image')
    .getByText('Immagine', { exact: true })
    .click();
  await expect(translation.locator('.block.image').first()).toBeVisible();

  await page.locator('#toolbar-save').click();
  await expect(page).toHaveURL(sitePath('/it/my-it-page'));
  await expect(page.locator('#page-document')).toContainText(
    'This is the italian text',
  );
}

test.describe('Multilingual site', () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
    await createContent(page, {
      contentType: 'Document',
      contentId: 'document',
      contentTitle: 'Test document',
      path: '/en',
    });
  });

  test('switches the language of the interface', async ({ page }) => {
    await page.goto(sitePath('/en'));
    await expect(page.getByText('Site Map')).toBeVisible();
    await page.getByLabel('Switch to italiano').click();

    await expect(page.getByText('Mappa del sito')).toBeVisible();
    await expect(page).toHaveURL(sitePath('/it'));
  });

  test('renders the language of the content on the server', async ({
    page,
  }) => {
    const response = await page.goto(sitePath('/it'));
    expect(await response!.text()).toContain('Mappa del sito');

    await expect(page.getByText('Mappa del sito')).toBeVisible();
    await expect(page.locator('.language-selector .selected')).toHaveText(
      'Italiano',
    );
    await expect
      .poll(async () => {
        const cookies = await page.context().cookies();
        return cookies.find(({ name }) => name === 'I18N_LANGUAGE')?.value;
      })
      .toBe('it');
  });

  test('goes from a translation to the original', async ({ page }) => {
    await page.goto(sitePath('/en/document'));
    await translateToItalian(page);

    await page.getByLabel('Vai a english').click();
    await expect(page).toHaveURL(sitePath('/en/document'));
    await expect(page.locator('#page-document')).toContainText('Test document');
  });

  test('unlinks and links a translation', async ({ page }) => {
    await page.goto(sitePath('/en/document'));
    await translateToItalian(page);
    await page.getByLabel('Vai a english').click();
    await expect(page.locator('#page-document')).toContainText('Test document');

    await page.getByLabel('More', { exact: true }).click();
    await page.getByText('Manage Translations', { exact: true }).click();
    await expect(page.getByText('Manage translations for')).toBeVisible();
    await expect(page.getByText('/en/document')).toBeVisible();
    const translation = page.getByText('/it/my-it-page', { exact: true });
    await expect(translation).toBeVisible();

    await page.getByLabel('Unlink translation for italiano').click();
    await expect(translation).toHaveCount(0);

    await page.getByLabel('Link translation for italiano').click();
    await page.getByLabel('Back', { exact: true }).last().click();
    await page.getByLabel('Browse Italiano').click();
    await page.getByLabel('Select My IT page').dblclick();
    await expect(translation).toBeVisible();
  });

  test('compares a translation with the original while editing', async ({
    page,
  }) => {
    await page.goto(sitePath('/en/document'));
    await translateToItalian(page);

    await page.getByRole('link', { name: 'Modifica', exact: true }).click();
    await expect(
      page.locator('.block.title [contenteditable="true"]'),
    ).toHaveText('My IT page');

    const compare = page.getByLabel('Confronta con', { exact: true });
    await expect(compare).toHaveAttribute('type', 'button');
    const box = (await compare.boundingBox())!;
    expect(box.width).toBeGreaterThanOrEqual(42);
    expect(box.height).toBeGreaterThanOrEqual(42);
    await compare.click();
    await page.getByLabel('Confronta con english').click();

    await expect(page.getByText('Test document')).toBeVisible();
    const translation = page.locator('.new-translation');
    await expect(
      translation.locator('.block.title [contenteditable="true"]'),
    ).toHaveText('My IT page');
    await fillTitle(translation, 'My IT page edited');
    await save(page);
    await expect(page).toHaveURL(sitePath('/it/my-it-page'));
    await expect(page.locator('#page-document')).toContainText(
      'My IT page edited',
    );
  });
});
