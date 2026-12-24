import { expect, test } from '../../test';
import { openBlockEditor } from './editor';
import { chooseBlock } from './editor-actions';

test.describe('Enter key behavior on focused blocks', () => {
  test.beforeEach(async ({ page }) => {
    await openBlockEditor(page);
  });
  for (const [name, type, label, section] of [
    ['Image', 'image', 'Image'],
    ['Grid', 'gridBlock', 'Grid'],
    ['Listing', 'listing', 'Listing'],
    ['Maps', 'maps', 'Maps', 'common'],
    ['Search', 'search', 'Search', 'common'],
    ['Teaser', 'teaser', 'Teaser'],
    ['Table of Contents', 'toc', 'Table of Contents', 'common'],
    ['Video', 'video', 'Video'],
  ]) {
    test(`Pressing Enter on a focused ${name} block opens Slate editor or block chooser`, async ({
      page,
    }) => {
      await chooseBlock(page, type, label, section);
      await page.keyboard.press('Enter');
      await expect(page.locator('.block-editor-slate')).toHaveCount(2);
    });
  }
});
