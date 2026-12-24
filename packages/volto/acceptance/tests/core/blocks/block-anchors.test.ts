import type { Locator, Page } from '@playwright/test';
import { save } from '../../blocks';
import { expect, test } from '../../test';
import { sitePath } from '../../site-path';
import { openBlockEditor } from './editor';
import { chooseBlock, clickSlateButton, selectText } from './editor-actions';

async function setTitle(page: Page, title: string) {
  const editor = page.locator('.block-editor-title [contenteditable=true]');
  await editor.fill(title);
  await expect(editor).toHaveText(title);
}

async function typeHeading(page: Page, block: Locator, text: string) {
  // Volto renders only the selected Text block as editable, so select it first.
  await block.click();
  const editor = block.locator('[contenteditable=true]');
  await expect(editor).toBeFocused();
  await editor.pressSequentially(text);
  await selectText(page, editor, text);
  await clickSlateButton(page, 'Title');
  await expect(editor.locator('h2')).toHaveText(text);
}

async function addTocWithHeadings(
  page: Page,
  title: string,
  headings: string[],
) {
  await setTitle(page, title);
  await page.locator('.block.slate [contenteditable=true]').click();
  await chooseBlock(page, 'toc', 'Table of Contents', 'common');

  // The table of contents takes the place of the empty text block.
  const toc = page.locator('.block-editor-toc');
  await toc.click();
  await toc.press('Enter');

  const textBlocks = page.locator('.block-editor-slate');
  for (const [index, heading] of headings.entries()) {
    await typeHeading(page, textBlocks.nth(index), heading);
    if (index < headings.length - 1) {
      await page.keyboard.press('End');
      await page.keyboard.press('Enter');
      await expect(textBlocks).toHaveCount(index + 2);
    }
  }
}

function tocLink(page: Page, id: string) {
  return page.locator(
    `.table-of-contents a[href="${sitePath(`/my-page#${id}`)}"]`,
  );
}

async function expectTocEntry(page: Page, id: string, text: string) {
  const heading = page.locator(`h2[id="${id}"]`);
  await expect(heading).toHaveText(text);
  await tocLink(page, id).click();
  await expect(heading).toBeInViewport();
}

test.describe('Block anchors', () => {
  test.beforeEach(async ({ page }) => {
    await openBlockEditor(page);
  });

  test('Add Block: add content to TOC', async ({ page }) => {
    const title = 'Slate Heading Anchors';
    await addTocWithHeadings(page, title, ['Title 1', 'Title 2']);
    await save(page);
    await expect(page.locator('.documentFirstHeading')).toHaveText(title);
    await expectTocEntry(page, 'title-1', 'Title 1');
    await expectTocEntry(page, 'title-2', 'Title 2');
  });

  test('TOC link moves the focus to the heading, which is not in the Tab order', async ({
    page,
  }) => {
    await addTocWithHeadings(page, 'Slate Heading Focus', ['Title 1']);
    await save(page);
    // The heading can receive focus, but is not a Tab stop.
    const heading = page.locator('h2[id="title-1"]');
    await expect(heading).toHaveAttribute('tabindex', '-1');
    // react-router-hash-link only keeps the focus on the target of the link
    // when it has a tabindex of its own.
    await tocLink(page, 'title-1').click();
    await expect(heading).toBeFocused();
  });

  test('Add Block: add content to TOC with special characters', async ({
    page,
  }) => {
    await addTocWithHeadings(
      page,
      'Slate Heading Anchors with special characters',
      ['Title 1', 'Title 2 ü à'],
    );
    await save(page);
    await expectTocEntry(page, 'title-1', 'Title 1');
    await expectTocEntry(page, 'title-2-u-a', 'Title 2 ü à');
  });

  test('Add Block: add content to TOC with inline formatting', async ({
    page,
  }) => {
    await addTocWithHeadings(
      page,
      'Slate Heading Anchors with inline formatting',
      ['Title 1 is not okay'],
    );
    const editor = page.locator('.block.slate [contenteditable=true]');
    await selectText(page, editor, 'not');
    await clickSlateButton(page, 'Italic');
    await expect(editor.locator('em')).toHaveText('not');
    await save(page);
    // The anchor of the heading ignores the inline formatting, and the TOC
    // entry links to it.
    await expect(page.locator('h2[id="title-1-is-not-okay"] em')).toHaveText(
      'not',
    );
    await expectTocEntry(page, 'title-1-is-not-okay', 'Title 1 is not okay');
  });
});
