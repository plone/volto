import { addBlockFromSlashMenu, save } from '../../blocks';
import { expect, test } from '../../test';
import { openBlockEditor } from './editor';

test('Add HTML block', async ({ page }) => {
  await openBlockEditor(page);
  await addBlockFromSlashMenu(page, 'html');
  const block = page.locator('.block.html');
  await block
    .locator('.npm__react-simple-code-editor__textarea')
    .fill('<pre>This is HTML</pre>');
  await block.getByLabel('Preview', { exact: true }).click();
  await expect(block.locator('pre')).toHaveText('This is HTML');
  await save(page);
  await expect(page.locator('#page-document pre')).toHaveText('This is HTML');
});
