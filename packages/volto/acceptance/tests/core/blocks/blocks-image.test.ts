import { expect, test } from '../../test';
import { addBlockFromChooser, save } from '../../blocks';
import { createContent } from '../../content';
import { expectLoadedImage } from '../../teaser';
import { openBlockEditor } from './editor';
import { externalImageURL, routeExternalMedia, uploadImage } from './media';
import { sitePath } from '../../site-path';

test.describe('Image blocks', () => {
  test.beforeEach(async ({ page }) => {
    await routeExternalMedia(page);
    await openBlockEditor(page);
  });

  test('Add image block', async ({ page }) => {
    await addBlockFromChooser(page, 'Image');
    const focusTarget = page
      .locator('.block-editor-image [tabindex="0"]')
      .last();
    await focusTarget.focus();
    await expect(focusTarget).toBeFocused();
    await page
      .getByLabel('Enter a URL to an image', { exact: true })
      .filter({ visible: true })
      .click();
    const input = page.locator(
      '.ui.input.editor-link.input-anchorlink-theme input',
    );
    await input.fill(externalImageURL);
    await input.press('Enter');
    await save(page);
    const image = page.locator('#page-document img');
    await expect(image).toHaveAttribute('src', externalImageURL);
    await expectLoadedImage(image);
    await page.reload();
    await expect(image).toHaveAttribute('src', externalImageURL);
    await expectLoadedImage(image);
  });

  test('Add image via upload', async ({ page }) => {
    await uploadImage(page);
    await save(page);
    const image = page.locator('.block.image img');
    await expect(image).toHaveAttribute(
      'src',
      /\/my-page\/image\.png\/@@images\/image-/,
    );
    await expectLoadedImage(image);
    await page.reload();
    await expect(image).toHaveAttribute(
      'src',
      /\/my-page\/image\.png\/@@images\/image-/,
    );
    await expectLoadedImage(image);
  });

  test('Create a image block document in edit mode', async ({ page }) => {
    await page.goto(sitePath('/'));
    await expect(page).toHaveURL(sitePath('/'));
    await page.locator('#toolbar-add').click();
    await page.locator('#toolbar-add-document').click();
    await uploadImage(page);
  });

  test('Create an image block and initially alt attr is empty', async ({
    page,
  }) => {
    await uploadImage(page);
    const alt = page.locator(
      '#sidebar-properties .field-wrapper-alt input#field-alt',
    );
    await expect(alt).toHaveAttribute('value', '');
    await expect(alt).toHaveValue('');
  });

  test('Create a image block using an existing content image', async ({
    page,
  }) => {
    await createContent(page, {
      contentType: 'Image',
      contentId: 'my-image',
      contentTitle: 'My Image',
      path: '/my-page',
    });
    await addBlockFromChooser(page, 'Image');
    await page
      .getByLabel('Enter a URL to an image', { exact: true })
      .filter({ visible: true })
      .click();
    const input = page.getByPlaceholder('Enter a URL to an image');
    await input.fill('/my-page/my-image');
    await input.press('Enter');
    const image = page.locator('.block.image img');
    await expect(image).toHaveAttribute(
      'src',
      /\/my-page\/my-image\/@@images\/image/,
    );
    await save(page);
    await expect(image).toHaveAttribute(
      'src',
      /\/my-page\/my-image\/@@images\/image-/,
    );
    await expectLoadedImage(image);
  });
});
