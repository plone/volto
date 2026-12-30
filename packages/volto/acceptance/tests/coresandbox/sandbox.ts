import type { Locator, Page } from '@playwright/test';
import { expect } from '../test';
import { createContent } from '../content';
import { login } from '../login';
import { sitePath } from '../site-path';

/** Creates content through the API and opens its edit view. */
export async function openEditor(
  page: Page,
  {
    contentType = 'Document',
    id = 'document',
    parent = '',
  }: { contentType?: string; id?: string; parent?: string } = {},
) {
  await login(page);
  await createContent(page, {
    contentType,
    contentId: id,
    contentTitle: 'Test document',
    path: parent,
  });
  await page.goto(sitePath(`${parent}/${id}/edit`));
  await expect(
    page.locator('.block.title [contenteditable="true"]'),
  ).toHaveText('Test document');
}

/** Opens the block chooser from the last text block. */
export async function openChooser(page: Page) {
  const block = page.locator('.block-editor-slate').last();
  // The button does nothing until the form is ready.
  await expect(async () => {
    await block.locator('[contenteditable=true]').click();
    await block.locator('button.block-add-button').click();
    await expect(page.locator('.blocks-chooser')).toBeVisible({
      timeout: 1000,
    });
  }).toPass();
}

export async function addBlock(page: Page, type: string) {
  await openChooser(page);
  await page.locator(`.blocks-chooser .mostUsed .button.${type}`).click();
  await expect(page.locator(`.block-editor-${type}`)).toBeVisible();
}

/** Chooses an option of a select field. */
export async function selectOption(page: Page, field: string, option: string) {
  const select = page.locator(`#field-${field}`);
  await select.locator('.react-select__control').click();
  await select
    .locator('.react-select__option')
    .getByText(option, { exact: true })
    .click();
}

/** Types a time in the panel that a time field opens. */
export async function fillTime(page: Page, field: Locator, time: string) {
  await field.click();
  await page.locator('.rc-time-picker-panel-input').fill(time);
  await page.keyboard.press('Escape');
}
