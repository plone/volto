import type { Locator, Page } from '@playwright/test';
import { expect, test } from '../../test';
import { save } from '../../blocks';
import { openBlockEditor } from '../blocks/editor';
import {
  clickSlateButton,
  linkSelection,
  selectRange,
  selectText,
  setCursorAfter,
} from '../blocks/editor-actions';
import { SENTENCE, slateEditor, typeInSlate } from './slate';

const URL = 'https://google.com';

/** Removes the link that the selected text is in. */
async function removeLink(page: Page, editor: Locator) {
  await clickSlateButton(page, 'Edit link');
  await page.locator('.slate-inline-toolbar .cancel').click();
  await expect(editor.locator('a.slate-editor-link')).toHaveCount(0);
  // The link form stays open until the editor loses the focus.
  await page.locator('h1.documentFirstHeading').click();
  await editor.click();
}

test.describe('Slate links', () => {
  test.beforeEach(async ({ page }) => {
    await openBlockEditor(page);
  });

  test('adds a link, removes it from a partial selection, and adds it again', async ({
    page,
  }) => {
    let editor = await typeInSlate(page, SENTENCE);
    await selectRange(page, editor, 'ideas', 'furiously');
    await linkSelection(page, URL);
    await expect(editor.locator('a.slate-editor-link')).toHaveText(
      'ideas sleep furiously',
    );
    await save(page);

    const paragraph = page.locator('#page-document p');
    await expect(paragraph).toHaveText(SENTENCE);
    await expect(paragraph.locator('a')).toHaveText('ideas sleep furiously');
    await expect(paragraph.locator('a')).toHaveAttribute('href', URL);

    await page.getByRole('link', { name: 'Edit', exact: true }).click();
    editor = slateEditor(page);
    await editor.click();
    await selectText(page, editor, 'sleep');
    await removeLink(page, editor);

    await selectRange(page, editor, 'green', 'sleep');
    await linkSelection(page, URL);
    await expect(editor.locator('a.slate-editor-link')).toHaveText(
      'green ideas sleep',
    );
    await save(page);

    await expect(paragraph).toHaveText(SENTENCE);
    await expect(paragraph.locator('a')).toHaveText('green ideas sleep');
    await expect(paragraph.locator('a')).toHaveAttribute('href', URL);
  });

  test('adds and removes links over several lines', async ({ page }) => {
    const editor = await typeInSlate(page, 'Colorless green ideas');
    await editor.press('Shift+Enter');
    await editor.pressSequentially(' ');
    await editor.press('Shift+Enter');
    await editor.pressSequentially('sleep furiously.');

    const link = editor.locator('a.slate-editor-link');
    await selectRange(page, editor, 'green', 'furiously');
    await linkSelection(page, URL);
    await expect(link).toContainText('green ideas');

    await selectText(page, editor, 'ideas');
    await removeLink(page, editor);

    await selectRange(page, editor, 'Colorless', 'furiously');
    await linkSelection(page, URL);
    await expect(link).toContainText('Colorless green ideas');
    await save(page);

    const viewLink = page.locator('#page-document p a');
    await expect(viewLink).toHaveAttribute('href', URL);
    await expect(viewLink).toContainText('Colorless green ideas');
    await expect(viewLink).toContainText('sleep furiously');
  });

  // https://github.com/plone/volto/pull/5186
  test('does not continue the link in the next block when pressing Enter', async ({
    page,
  }) => {
    const text = 'Colorless green ideas sleep furiously';
    const editor = await typeInSlate(page, text);
    await selectRange(page, editor, 'ideas', 'furiously');
    await linkSelection(page, URL);
    await expect(editor.locator('a.slate-editor-link')).toHaveCount(1);

    await setCursorAfter(editor, 'furiously');
    await editor.press('ArrowRight');
    await editor.press('Enter');
    await expect(page.locator('.block-editor-slate')).toHaveCount(2);
    await typeInSlate(page, 'Hello');
    await save(page);

    await expect(page.locator('#page-document p')).toHaveText([text, 'Hello']);
    await expect(page.locator('#page-document p a')).toHaveText([
      'ideas sleep furiously',
    ]);
    await expect(page.locator('#page-document p a')).toHaveAttribute(
      'href',
      URL,
    );
  });
});
