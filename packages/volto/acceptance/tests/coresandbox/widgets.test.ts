import { expect, test } from '../test';
import { save } from '../blocks';
import {
  clickSlateButton,
  selectText,
  setCursorAfter,
} from '../core/blocks/editor-actions';
import { createContent } from '../content';
import { fixturePath } from '../fixtures';
import { sitePath } from '../site-path';
import { addBlock, openEditor } from './sandbox';

test.describe('Widgets of a block', () => {
  test.beforeEach(async ({ page }) => {
    await openEditor(page);
    await createContent(page, {
      contentType: 'Image',
      contentId: 'my-image',
      contentTitle: 'My Image',
      path: '/document',
    });
    await addBlock(page, 'testBlock');
  });

  const externalImage =
    'https://github.com/plone/volto/raw/main/logos/volto-colorful.png';
  for (const { name, url, src } of [
    {
      name: 'an existing image',
      url: '/document/my-image',
      src: '/document/my-image/@@images/image/teaser',
    },
    { name: 'an external image', url: externalImage, src: externalImage },
  ]) {
    test(`image widget adds and removes ${name}`, async ({ page }) => {
      await page.route(externalImage, (route) =>
        route.fulfill({ path: fixturePath('image.png') }),
      );
      await page.getByLabel('Add item').click();
      await page.getByLabel('Enter a URL to an image').click();
      const input = page.getByPlaceholder('Enter a URL to an image');
      await input.fill(url);
      await input.press('Enter');

      const image = page.locator('.image-upload-widget-image > img');
      await expect
        .poll(async () => await image.getAttribute('src'))
        .toContain(src);
      await page.locator('.image-upload-widget-toolbar svg').click();
      await expect(image).toHaveCount(0);
    });
  }

  test('saves the default values of the fields', async ({ page }) => {
    const field = page.locator('#field-firstWithDefault');
    await expect(field).toHaveValue('Some default value');
    await page.getByLabel('Add item').click();
    await expect(page.getByText('Item #1', { exact: true })).toHaveCount(1);
    await expect(page.getByLabel('Extra')).toHaveValue('Extra default');
    const request = page.waitForRequest(
      (request) => request.method() === 'PATCH',
    );
    await save(page);

    const { blocks } = (await request).postDataJSON();
    const block = Object.values<any>(blocks).find(
      (block) => block['@type'] === 'testBlock',
    );
    expect(block.style).toEqual({ color: 'red' });
    expect(block.slides[0].extraDefault).toBe('Extra default');

    await page.goto(sitePath('/document/edit'));
    await page.locator('.block-editor-testBlock').click();
    await expect(field).toHaveValue('Some default value');
    await expect(page.getByLabel('Extra')).toHaveValue('Extra default');
  });

  test('rich text widget keeps the white space', async ({ page }) => {
    const editor = page.locator('.slate_wysiwyg_box [contenteditable=true]');
    await editor.click();
    await editor.pressSequentially('   hello   world   ');
    await save(page);
    const block = page.locator('.test-block');
    await expect(block).toContainText('hello');
    expect(await block.textContent()).toContain('<p>   hello   world   </p>');
  });

  test('rich text widget ends a list on an empty item', async ({ page }) => {
    const editor = page.locator('.slate_wysiwyg_box [contenteditable=true]');
    await editor.click();
    await editor.pressSequentially('hello welcome to plone');
    await selectText(page, editor, 'hello');
    await clickSlateButton(page, 'Bulleted list');
    await expect(editor.locator('ul li')).toHaveCount(1);

    await setCursorAfter(editor, 'plone');
    await editor.press('Enter');
    await expect(editor.locator('ul li')).toHaveCount(2);
    await editor.press('Enter');
    await expect(editor.locator('ul li')).toHaveCount(1);
    await save(page);
    await expect(page.locator('.test-block')).toContainText('<p></p>');
  });

  test('object list widget adds, opens, and removes items', async ({
    page,
  }) => {
    const item = (number: number) =>
      page.getByText(`Item #${number}`, { exact: true });
    const fields = (number: number) =>
      page.locator(
        `[aria-labelledby="fieldset-default-field-label-href-0-slides-${number - 1}"]`,
      );
    for (const number of [1, 2, 3]) {
      await page.getByLabel('Add item').click();
      await expect(item(number)).toHaveCount(1);
      await expect(fields(number)).toBeVisible();
    }

    await item(2).click();
    await expect(fields(2)).toBeVisible();
    await expect(fields(3)).toBeHidden();

    await page.getByLabel('Remove item #3').click();
    await expect(item(3)).toHaveCount(0);
  });

  test('object browser widget opens in the current path', async ({ page }) => {
    await page
      .locator('[aria-labelledby="fieldset-default-field-label-href"]')
      .getByLabel('Open object browser')
      .click();
    const browser = page.locator('aside');
    await expect(browser.getByText('My Image')).toBeVisible();
    await expect(browser.locator('.breadcrumbs')).toContainText('document');
  });
});
