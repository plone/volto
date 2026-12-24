import type { Page } from '@playwright/test';
import { expect, test } from '../../test';
import { createContent } from '../../content';
import { login } from '../../login';
import { addBlockFromSlashMenu, save } from '../../blocks';
import { addTextLink } from './editor-actions';
import { sitePath } from '../../site-path';

test.use({ viewport: { width: 1280, height: 1200 } });
test.beforeEach(async ({ page }) => {
  await createContent(page, {
    contentType: 'Document',
    contentId: 'document',
    contentTitle: 'Test document',
  });
  await createContent(page, {
    contentType: 'Document',
    contentId: 'my-page',
    contentTitle: 'My Page',
    path: '/document',
  });
  await createContent(page, {
    contentType: 'Image',
    contentId: 'my-image',
    contentTitle: 'My Image',
    path: '/document',
  });
  await login(page);
  await page.goto(sitePath('/document/edit'));
  await addBlockFromSlashMenu(page, 'gridBlock', 'grid');
  await page.getByText('2 columns', { exact: true }).click();
});
async function addColumn(
  page: Page,
  position: number,
  type: string,
  label: string,
) {
  await page
    .getByRole('button', {
      name: `Add block in position ${position}`,
      exact: true,
    })
    .click();
  if (type === 'slate')
    await page
      .locator('.blocks-chooser')
      .getByLabel('Unfold Text blocks', { exact: true })
      .click();
  await page
    .locator(
      `.blocks-chooser .${type === 'slate' ? 'text' : 'mostUsed'} .button.${type}`,
    )
    .getByText(label, { exact: true })
    .click();
}
test('As editor I can add a Grid', async ({ page }) => {
  await addColumn(page, 0, 'image', 'Image');
  await page.locator('.block.image .toolbar-inner .buttons').first().click();
  await page
    .locator('aside')
    .getByLabel('Select My Image', { exact: true })
    .dblclick();
  await addColumn(page, 1, 'slate', 'Text');
  await page
    .locator('.block.gridBlock.selected .slate-editor [contenteditable=true]')
    .fill('Colorless green ideas sleep furiously.');
  await save(page);
  await expect(page.locator('.block.gridBlock')).toContainText(
    'Colorless green ideas sleep furiously.',
  );
  await page.getByRole('link', { name: 'Edit', exact: true }).click();
  const grid = page.locator('.block.inner.gridBlock');
  await grid.click();
  await grid.locator('.block-editor-slate').click();
  await grid.getByLabel('Reset element 1', { exact: true }).click();
  await grid.getByLabel('Remove element 1', { exact: true }).click();
  await grid.getByLabel('Add element to container', { exact: true }).click();
  await addColumn(page, 1, 'teaser', 'Teaser');
  await page
    .locator(
      '.objectbrowser-field[aria-labelledby="fieldset-default-field-label-href"]',
    )
    .getByRole('button', { name: 'Open object browser' })
    .click();
  await page
    .locator('aside')
    .getByLabel('Select My Page', { exact: true })
    .dblclick();
  await save(page);
  await expect(page.locator('.block.gridBlock')).toContainText('My Page');
});
test('As editor I can add a Grid with slate block on it', async ({ page }) => {
  await addColumn(page, 1, 'slate', 'Text');
  await addTextLink(
    page,
    page.locator(
      '.block.gridBlock.selected .slate-editor [contenteditable=true]',
    ),
    'https://google.com',
  );
  await save(page);
  const paragraph = page.locator('.block.gridBlock.two p');
  await expect(paragraph).toHaveText('Colorless green ideas sleep furiously.');
  await expect(paragraph.locator('a')).toHaveAttribute(
    'href',
    'https://google.com',
  );
});

for (const action of ['copy', 'cut'] as const) {
  test(`As editor I can ${action} a block into a Grid`, async ({ page }) => {
    // The setup leaves an empty grid, so start again from an empty page.
    await page.goto(sitePath('/document/edit'));
    const text = 'Move me into the grid';
    const editor = page.locator('.block.slate [contenteditable=true]');
    await editor.click();
    await editor.pressSequentially(text);
    await editor.press('Enter');
    await expect(page.locator('.block-editor-slate')).toHaveCount(2);
    // The new block takes the focus once it is ready.
    await expect(editor.last()).toBeFocused();

    const block = page.locator('.block-editor-slate').first();
    await block.click();
    // Shift+click extends the selection from the selected block.
    await expect(block.locator('.block.slate.selected')).toBeVisible();
    await block.click({ modifiers: ['Shift'] });
    await page.locator(`#toolbar-${action}-blocks`).click();

    // A text block that is not selected can be read-only, so select it first.
    const lastBlock = page.locator('.block-editor-slate').last();
    await lastBlock.click();
    const last = lastBlock.locator('[contenteditable=true]');
    await expect(last).toBeFocused();
    await last.pressSequentially('/grid');
    await expect(
      page.locator('.power-user-menu .item.active.gridBlock'),
    ).toBeVisible();
    await last.press('Enter');
    await page.getByText('2 columns', { exact: true }).click();
    await addColumn(page, 0, 'slate', 'Text');
    await page.locator('#toolbar-paste-blocks').click();

    const grid = page.locator('.block.gridBlock');
    await expect(grid.getByText(text)).toHaveCount(1);
    await save(page);
    await expect(grid.getByText(text)).toHaveCount(1);
    await expect(page.locator('#page-document').getByText(text)).toHaveCount(
      action === 'copy' ? 2 : 1,
    );
  });
}
