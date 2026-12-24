import { expect, test } from '../../test';
import { addBlockFromSlashMenu, save } from '../../blocks';
import { openBlockEditor } from '../blocks/editor';
import { pasteHTML, setCursorAfter } from '../blocks/editor-actions';
import { slateEditor, typeInSlate } from './slate';

const HTML =
  '<p>For simplicity, emissions arising (CRF 3B) were presented for all livestock type h CH<sub>4</sub> and N<sub>2</sub>O), e CO<sub>2</sub>e value.single CO<sub>2</sub>e figure.</p>';
const TEXT =
  'For simplicity, emissions arising (CRF 3B) were presented for all livestock type h CH4 and N2O), e CO2e value.single CO2e figure.';

test.describe('Pasting in Slate', () => {
  test.beforeEach(async ({ page }) => {
    await openBlockEditor(page);
  });

  test('pastes an external image', async ({ page }) => {
    const src = 'https://dummyimage.com/600x400/000/fff';
    await page.route(src, (route) =>
      route.fulfill({ contentType: 'image/svg+xml', body: '<svg/>' }),
    );
    const editor = await typeInSlate(page, "Let's paste external images");
    await setCursorAfter(editor, 'images');
    await editor.press('Shift+Enter');
    await pasteHTML(editor, `<img alt="" src="${src}" />`);
    await expect(editor.locator('img')).toHaveAttribute('src', src);

    await save(page);
    await expect(page.locator('#page-document span img')).toHaveAttribute(
      'src',
      src,
    );
  });

  test('pastes HTML in one block', async ({ page }) => {
    const editor = slateEditor(page);
    await editor.click();
    await pasteHTML(editor, HTML);
    await expect(page.locator('.block-editor-slate')).toContainText(TEXT);

    await save(page);
    await expect(page.locator('#page-document p')).toHaveText([TEXT]);
  });

  test('pastes text with line breaks in one block', async ({ page }) => {
    const editor = slateEditor(page);
    await editor.click();
    await pasteHTML(
      editor,
      `<p><strong>Lorem Ipsum</strong>
is simply dummy text of the printing and typesetting industry.
</p>`,
    );
    await expect(editor).toContainText('Lorem Ipsum');

    await save(page);
    const paragraph = page.locator('#page-document > p');
    await expect(paragraph).toHaveCount(1);
    expect(await paragraph.innerHTML()).toBe(
      '<strong>Lorem Ipsum</strong> is simply dummy text of the printing and typesetting industry.',
    );
  });

  test('drops empty links', async ({ page }) => {
    const editor = await typeInSlate(page, 'Before');
    await pasteHTML(
      editor,
      `<a href="/ims/greenhouse-gas-emissions-from-agriculture#_msocom_1"></a>
      `,
    );
    await editor.pressSequentially('After');

    await save(page);
    await expect(page.locator('#page-document p')).toContainText('Before');
    await expect(page.locator('#page-document p')).toContainText('After');
    await expect(page.locator('#page-document p a')).toHaveCount(0);
  });

  test('pastes text and HTML in the cells of a table', async ({ page }) => {
    await addBlockFromSlashMenu(page, 'slateTable', 'table');
    const table = page.locator('.block.table table');
    const headerCell = table.locator('thead th').first();
    const bodyCell = table.locator('tbody td').first();
    for (const [cell, html, text] of [
      [headerCell, 'Some Text from Clipboard', 'Some Text from Clipboard'],
      [bodyCell, HTML, TEXT],
    ] as const) {
      await cell.click();
      const editor = cell.locator('[contenteditable=true]');
      await expect(editor).toBeFocused();
      await pasteHTML(editor, html);
      await expect(cell).toContainText(text);
    }

    await save(page);
    const view = page.locator('#page-document table');
    await expect(view.locator('thead th').first()).toHaveText(
      'Some Text from Clipboard',
    );
    await expect(view.locator('tbody td').first()).toHaveText(TEXT);
  });
});
