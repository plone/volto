import { fixturePath } from '../../fixtures';
import type { Page } from '@playwright/test';
import { expect } from '../../test';
import { addBlockFromChooser } from '../../blocks';
import { expectLoadedImage } from '../../teaser';

export const externalImageURL =
  'https://github.com/plone/volto/raw/main/logos/volto-colorful.png';
export const youtubeURL = 'https://youtu.be/T6J3d35oIAY';
export const mp4URL = 'https://1.videolyser.de/videos/1714848/11745228_hd.mp4';

export async function routeExternalMedia(page: Page) {
  for (const url of [
    externalImageURL,
    '**/img.youtube.com/vi/T6J3d35oIAY/sddefault.jpg',
    '**/vumbnail.com/85804536.jpg',
  ]) {
    await page.route(url, (route) =>
      route.fulfill({
        path: fixturePath('image.png'),
        contentType: 'image/png',
      }),
    );
  }
  // The source checks the configured video URL, not decoding or playback.
  await page.route(mp4URL, (route) => route.fulfill({ status: 204, body: '' }));
}

export async function uploadImage(page: Page) {
  await addBlockFromChooser(page, 'Image');
  await page
    .locator('.block-editor-image input[type=file]')
    .setInputFiles(fixturePath('image.png'));
  const image = page.locator('.block.image img');
  await expect(image).toHaveAttribute('src', /\/image\.png\/@@images\/image-/);
  await expectLoadedImage(image);
}
