import { expect, test } from '../../test';
import { save } from '../../blocks';
import { openBlockEditor } from '../blocks/editor';
import {
  clickSlateButton,
  selectRange,
  selectText,
} from '../blocks/editor-actions';
import { SENTENCE, typeInSlate } from './slate';

test.describe('Slate text format', () => {
  test.beforeEach(async ({ page }) => {
    await openBlockEditor(page);
  });

  for (const { button, tag, from, to, word } of [
    { button: 'Bold', tag: 'strong', from: 'Colorless', to: 'green' },
    { button: 'Italic', tag: 'em', from: 'Colorless', to: 'green' },
    { button: 'Title', tag: 'h2', from: 'Colorless', to: 'green' },
    { button: 'Subtitle', tag: 'h3', from: 'Colorless', to: 'green' },
    {
      button: 'Blockquote',
      tag: 'blockquote',
      from: 'sleep',
      to: 'furiously',
      word: 'furiously',
    },
  ].map((format) => ({ word: 'Colorless', ...format }))) {
    test(`${button} can be set, unset, and set again`, async ({ page }) => {
      const editor = await typeInSlate(page, SENTENCE);
      const formatted = editor.locator(tag).filter({ hasText: word });

      await selectRange(page, editor, from, to);
      await clickSlateButton(page, button);
      await expect(formatted).toHaveCount(1);

      await selectText(page, editor, word);
      await clickSlateButton(page, button);
      await expect(formatted).toHaveCount(0);

      await selectText(page, editor, word);
      await clickSlateButton(page, button);
      await expect(formatted).toHaveCount(1);

      await save(page);
      await expect(page.locator(`#page-document ${tag}`)).toContainText(word);
    });
  }

  for (const { button, tag } of [
    { button: 'Title', tag: 'h2' },
    { button: 'Subtitle', tag: 'h3' },
  ]) {
    test(`${button} keeps the bold text inside one heading`, async ({
      page,
    }) => {
      const editor = await typeInSlate(page, SENTENCE);
      await selectText(page, editor, 'Colorless');
      await clickSlateButton(page, 'Bold');
      await expect(editor.locator('strong')).toHaveText('Colorless');

      await selectRange(page, editor, 'Colorless', 'green');
      await clickSlateButton(page, button);
      await expect(editor.locator(tag)).toHaveCount(1);

      await save(page);
      const heading = page.locator(`#page-document ${tag}`);
      await expect(heading).toHaveText(SENTENCE);
      await expect(heading.locator('> *')).toHaveCount(1);
    });
  }
});
