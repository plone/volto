import { expect, test } from '../../test';
import { save } from '../../blocks';
import { openBlockEditor } from '../blocks/editor';
import {
  clickSlateButton,
  pasteHTML,
  selectRange,
  selectText,
  setCursorAfter,
} from '../blocks/editor-actions';
import { SENTENCE, typeInSlate } from './slate';

test.describe('Slate lists', () => {
  test.beforeEach(async ({ page }) => {
    await openBlockEditor(page);
  });

  for (const { button, tag } of [
    { button: 'Bulleted list', tag: 'ul' },
    { button: 'Numbered list', tag: 'ol' },
  ]) {
    test(`${button} can be added and split`, async ({ page }) => {
      const editor = await typeInSlate(page, SENTENCE);
      await selectText(page, editor, 'green');
      await clickSlateButton(page, button);
      await expect(editor.locator(`${tag} li`)).toHaveCount(1);

      await setCursorAfter(editor, 'ideas');
      await editor.press('Enter');
      await expect(editor.locator(`${tag} li`)).toHaveCount(2);

      await save(page);
      await expect(page.locator(`#page-document ${tag} li`)).toHaveText([
        'Colorless green ideas',
        'sleep furiously.',
      ]);
    });

    test(`${button} can be removed`, async ({ page }) => {
      const editor = await typeInSlate(page, SENTENCE);
      await selectText(page, editor, 'green');
      await clickSlateButton(page, button);
      await setCursorAfter(editor, 'ideas');
      await editor.press('Enter');
      await expect(editor.locator(`${tag} li`)).toHaveCount(2);

      await selectRange(page, editor, 'green', 'sleep');
      await clickSlateButton(page, button);
      await expect(page.locator(`.slate-editor ${tag}`)).toHaveCount(0);

      await save(page);
      await expect(page.locator('#page-document p')).toHaveText([
        'Colorless green ideas',
        'sleep furiously.',
      ]);
    });
  }

  test('turns an empty list into a text block when pressing Enter', async ({
    page,
  }) => {
    const editor = await typeInSlate(page, SENTENCE);
    await selectText(page, editor, 'green');
    await clickSlateButton(page, 'Bulleted list');
    await expect(editor.locator('ul li')).toHaveCount(1);

    await selectRange(page, editor, 'Colorless', 'furiously.');
    await editor.press('Backspace');
    await expect(editor).not.toContainText('Colorless');
    await editor.press('Enter');
    await expect(editor.locator('ul')).toHaveCount(0);

    await save(page);
    await expect(page.locator('#page-document p')).toHaveText(['']);
  });

  test('adds a list with bold text', async ({ page }) => {
    const editor = await typeInSlate(page, SENTENCE);
    await selectText(page, editor, 'Colorless green');
    await clickSlateButton(page, 'Bold');
    await expect(editor.locator('strong')).toHaveText('Colorless green');
    await selectText(page, editor, 'Colorless green');
    await clickSlateButton(page, 'Bulleted list');
    await expect(editor.locator('ul li')).toHaveCount(1);

    await setCursorAfter(editor, 'ideas');
    await editor.press('Enter');
    await expect(editor.locator('ul li')).toHaveCount(2);

    await save(page);
    const items = page.locator('#page-document ul li');
    await expect(items.locator('strong')).toHaveText(['Colorless green']);
    await expect(items.nth(1)).toHaveText('sleep furiously.');
  });

  for (const { name, html, tag, text } of [
    {
      name: 'bold text copied from Slate',
      html: "<strong><span><span>This is slate's own</span></span></strong>",
      tag: 'strong',
      text: "This is slate's own",
    },
    {
      name: 'bold text copied from elsewhere',
      html: '<b>External bold content</b>',
      tag: 'b',
      text: 'External bold content',
    },
  ]) {
    test(`pastes ${name} in a bold list`, async ({ page }) => {
      const content = "This is slate's own bold content";
      const editor = await typeInSlate(page, content);
      await selectText(page, editor, content);
      await clickSlateButton(page, 'Bulleted list');
      await expect(editor.locator('ul li')).toHaveCount(1);
      await selectText(page, editor, content);
      await clickSlateButton(page, 'Bold');
      await expect(editor.locator('strong')).toHaveText(content);

      await setCursorAfter(editor, 'content');
      await editor.press('Enter');
      await expect(editor.locator('ul li')).toHaveCount(2);
      await pasteHTML(editor, html);
      await expect(editor.locator('ul li').nth(1)).toContainText(text);

      await save(page);
      const items = page.locator('#page-document ul li');
      await expect(items.nth(0).locator('strong')).toHaveText(content);
      await expect(
        items.nth(1).locator(tag).filter({ hasText: text }).first(),
      ).toBeVisible();
    });
  }
});
