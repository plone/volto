import { expect, test } from '../../test';
import { save } from '../../blocks';
import { openBlockEditor } from '../blocks/editor';
import {
  clickSlateButton,
  selectText,
  setCursorAfter,
  slateButton,
} from '../blocks/editor-actions';
import { SENTENCE, slateEditor, typeInSlate } from './slate';

test.describe('Slate text', () => {
  test.beforeEach(async ({ page }) => {
    await openBlockEditor(page);
  });

  test('saves the typed content', async ({ page }) => {
    const editor = await typeInSlate(page, 'Hello Slate World');
    await editor.press('Enter');
    await save(page);
    await expect(page.locator('#page-document')).toContainText(
      'Hello Slate World',
    );
  });

  test('splits a block in two when pressing Enter in the middle of the text', async ({
    page,
  }) => {
    const editor = await typeInSlate(page, 'hello, world');
    for (let i = 0; i < 'world'.length; i++) await editor.press('ArrowLeft');
    await editor.press('Enter');

    await expect(page.locator('.block-editor-slate .slate-editor')).toHaveText([
      'hello,',
      'world',
    ]);

    await save(page);
    await expect(page.locator('#page-document p')).toHaveText([
      'hello,',
      'world',
    ]);
  });

  test('shows the add block button on a new block created from a formatted one', async ({
    page,
  }) => {
    const text = 'Colorless green ideas sleep furiously';
    const editor = await typeInSlate(page, text);
    await selectText(page, editor, text);
    await clickSlateButton(page, 'Bold');
    await setCursorAfter(editor, 'furiously');
    await editor.press('Enter');

    await expect(page.locator('.block-editor-slate')).toHaveCount(2);
    await expect(
      page
        .locator('.block-editor-slate')
        .last()
        .locator('button.block-add-button'),
    ).toBeVisible();

    await save(page);
    await expect(page.locator('#page-document p strong').first()).toHaveText(
      text,
    );
  });

  test('shows the toolbar when selecting part of the text', async ({
    page,
  }) => {
    const editor = await typeInSlate(page, SENTENCE);
    await selectText(page, editor, 'furiously.');
    await expect(slateButton(page, 'Bold')).toBeVisible();
    await save(page);
    await expect(page.locator('#page-document')).toContainText(SENTENCE);
  });

  test('adds a table with the slash menu', async ({ page }) => {
    await typeInSlate(page, '/t');
    await expect(
      page.locator('.power-user-menu .item.active.slateTable'),
    ).toBeVisible();
    await slateEditor(page).press('Enter');
    await expect(page.locator('.block.table')).toBeVisible();
    await save(page);
    await expect(page.locator('#page-document table')).toBeVisible();
  });
});
