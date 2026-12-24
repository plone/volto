import type { Page } from '@playwright/test';
import { expect, test } from '../../test';
import { openBlockEditor } from './editor';
import {
  clickSlateButton,
  selectText,
  setCursorBefore,
} from './editor-actions';

const textBlocks = (page: Page) =>
  page.locator('.block-editor-slate .slate-editor [contenteditable=true]');

/** Types each text in a text block of its own. */
async function typeBlocks(page: Page, ...texts: string[]) {
  for (const [index, text] of texts.entries()) {
    const editor = textBlocks(page).nth(index);
    await editor.click();
    await editor.pressSequentially(text);
    if (text) await expect(editor).toHaveText(text);
    if (index < texts.length - 1) {
      await editor.press('Enter');
      await expect(textBlocks(page)).toHaveCount(index + 2);
    }
  }
}

test.beforeEach(async ({ page }) => {
  await openBlockEditor(page);
});

test.describe('Slate Backspace Behavior', () => {
  test('Backspace at start of second block deletes it and merges content into first block', async ({
    page,
  }) => {
    await typeBlocks(page, 'First block text', 'Second block text');
    await setCursorBefore(textBlocks(page).last(), 'Second');
    await page.keyboard.press('Backspace');
    await expect(textBlocks(page)).toHaveCount(1);
    await expect(textBlocks(page)).toHaveText(
      'First block textSecond block text',
    );
  });

  test('Enter after Backspace merge splits back into a new block', async ({
    page,
  }) => {
    await typeBlocks(page, 'Hello', 'World');
    await setCursorBefore(textBlocks(page).last(), 'World');
    await page.keyboard.press('Backspace');
    await expect(textBlocks(page)).toHaveCount(1);
    await expect(textBlocks(page)).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(textBlocks(page)).toHaveText(['Hello', 'World']);
  });

  // Regression test for #8347: Backspace right after a styled (bold) inline
  // element must NOT be treated as "cursor at block start".
  test('Backspace right after a bold inline element does not merge blocks', async ({
    page,
  }) => {
    await typeBlocks(page, 'First block', 'JavaScript programming');
    const editor = textBlocks(page).last();
    await selectText(page, editor, 'JavaScript');
    await clickSlateButton(page, 'Bold');
    await expect(editor.locator('strong')).toHaveText('JavaScript');

    // The start of the text leaf that follows the bold element.
    await setCursorBefore(editor, 'programming');
    await page.keyboard.press('Backspace');
    await expect(textBlocks(page)).toHaveText([
      'First block',
      'JavaScriptprogramming',
    ]);
    await expect(editor.locator('strong')).toHaveText('JavaScript');
  });

  // Regression test for #8347: a list item containing an inline link followed
  // by a text leaf. Backspace at the start of that trailing leaf used to crash
  // slate-react with "Cannot get the leaf node at path [1,0] ...".
  test('Backspace right after a link inside a list item does not corrupt the block', async ({
    page,
  }) => {
    const text = 'Built with JavaScript programming';
    await typeBlocks(page, 'First block', text);
    const editor = textBlocks(page).last();
    await selectText(page, editor, text);
    await clickSlateButton(page, 'Bulleted list');
    await expect(editor.locator('li')).toHaveText(text);
    await selectText(page, editor, 'JavaScript');
    await clickSlateButton(page, 'Add link');
    const input = page.locator('.slate-toolbar .link-form-container input');
    await input.pressSequentially('https://demo.plone.org/');
    await input.press('Enter');
    await expect(editor.locator('a')).toHaveText('JavaScript');

    await setCursorBefore(editor, 'programming');
    await page.keyboard.press('Backspace');
    await expect(textBlocks(page)).toHaveText([
      'First block',
      'Built with JavaScriptprogramming',
    ]);
    await expect(editor.locator('a')).toHaveText('JavaScript');
    await expect(editor.locator('a')).toHaveAttribute(
      'href',
      /https:\/\/demo\.plone\.org/,
    );
  });
});

test.describe('Slate Delete key behavior', () => {
  test('Delete at end of A merges B text block into A and removes B', async ({
    page,
  }) => {
    await typeBlocks(page, 'First block text', 'Second block text');
    await textBlocks(page).first().click();
    await page.keyboard.press('End');
    await page.keyboard.press('Delete');
    await expect(textBlocks(page)).toHaveCount(1);
    await expect(textBlocks(page)).toHaveText(
      'First block textSecond block text',
    );
  });

  test('Delete at end of A removes empty next slate block', async ({
    page,
  }) => {
    await typeBlocks(page, 'Keep me', '');
    await textBlocks(page).first().click();
    await page.keyboard.press('End');
    await page.keyboard.press('Delete');
    await expect(textBlocks(page)).toHaveCount(1);
    await expect(textBlocks(page)).toHaveText('Keep me');
  });

  test('Delete at end of A does nothing when next block is non-text (Description)', async ({
    page,
  }) => {
    await typeBlocks(page, 'Alpha text', '');
    await textBlocks(page).last().click();
    await page.getByRole('button', { name: 'Add block', exact: true }).click();
    await page
      .locator('.blocks-chooser')
      .getByLabel('Unfold Text blocks', { exact: true })
      .click();
    await page.locator('.blocks-chooser .text .button.description').click();
    const description = page.locator(
      '.block.description [contenteditable="true"]',
    );
    await description.click();
    await description.pressSequentially('Meta info');

    await textBlocks(page).first().click();
    await page.keyboard.press('End');
    await page.keyboard.press('Delete');
    await expect(textBlocks(page)).toHaveText('Alpha text');
    await expect(description).toHaveText('Meta info');
  });
});
