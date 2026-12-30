import { createContent } from '../../content';
import { login } from '../../login';
import { expect, test } from '../../test';
import { sitePath } from '../../site-path';

const TEXT = 'The quick brown fox jumps over the lazy dog';

test('keeps the cursor at the click position when clicking at the end of a slate block', async ({
  page,
}) => {
  await login(page);
  const blocks = Object.fromEntries(
    ['ab', 'abc', 'ab', TEXT].map((text, index) => [
      `block-${index + 1}`,
      {
        '@type': 'slate',
        value: [{ type: 'p', children: [{ text }] }],
      },
    ]),
  );
  await createContent(page, {
    contentType: 'Document',
    contentId: 'my-page',
    contentTitle: 'My Page',
    bodyModifier: (body) => ({
      ...body,
      blocks,
      blocks_layout: { items: Object.keys(blocks) },
    }),
  });
  await page.goto(sitePath('/my-page/edit'));

  const editor = page
    .locator('.block-editor-slate .slate-editor [contenteditable=true]')
    .last();
  await editor.scrollIntoViewIfNeeded();
  await expect(editor).toHaveText(TEXT);
  // The last pixel of the text.
  const position = await editor.evaluate((element) => {
    const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
    const node = walker.nextNode()!;
    const range = document.createRange();
    range.setStart(node, node.textContent!.length - 1);
    range.setEnd(node, node.textContent!.length);
    const rect = range.getClientRects()[0];
    const box = element.getBoundingClientRect();
    return {
      x: rect.right - box.left - 1,
      y: rect.top - box.top + rect.height / 2,
    };
  });
  await editor.click({ position });

  await expect(page.locator('.block.slate').last()).toHaveClass(/selected/);
  await expect
    .poll(() =>
      page.evaluate(() => {
        const range = window.getSelection()?.getRangeAt(0);
        return range?.startContainer.nodeType === Node.TEXT_NODE
          ? range.startOffset
          : -1;
      }),
    )
    .toBe(TEXT.length);
});
