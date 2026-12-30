import { expect, test } from '../../test';
import { save } from '../../blocks';
import { openBlockEditor } from './editor';
import { searchFromHeader } from '../basic/header-search';
import { sitePath } from '../../site-path';

test.describe('Block Indexing Tests', () => {
  test.beforeEach(async ({ page }) => {
    await openBlockEditor(page);
  });

  test('Index Text Block', async ({ page }) => {
    const editor = page.locator('.block.slate [contenteditable=true]');
    await editor.fill('Noam Avram Chomsky');
    await expect(editor).toHaveText('Noam Avram Chomsky');
    await save(page);
    await searchFromHeader(page, 'Avram');
    await expect(page.locator('#content-core')).toContainText('My Page');
    await expect(page.locator('.summary.url')).toHaveText('My Page');
    await expect(page.locator('.summary.url')).toHaveAttribute(
      'href',
      sitePath('/my-page'),
    );
  });
});
