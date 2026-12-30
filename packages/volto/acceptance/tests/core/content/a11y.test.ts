import type { Page } from '@playwright/test';
import { expectNoAccessibilityViolations } from '../../accessibility';
import { fixturePath } from '../../fixtures';
import { login } from '../../login';
import { sitePath } from '../../site-path';
import { expect, test } from '../../test';

async function setTitle(page: Page, title: string) {
  await page.locator('.block.title [contenteditable=true]').fill(title);
}

const contentTypes: {
  type: string;
  id: string;
  fill: (page: Page) => Promise<void>;
}[] = [
  {
    type: 'Event',
    id: 'event',
    fill: (page) => setTitle(page, 'Test Event'),
  },
  {
    type: 'File',
    id: 'file',
    fill: async (page) => {
      await page.locator('#field-title').fill('Test File');
      await page.locator('#field-description').fill('File description');
      await page.locator('#field-file').setInputFiles(fixturePath('file.pdf'));
    },
  },
  {
    type: 'Image',
    id: 'image',
    fill: async (page) => {
      await page.locator('#field-title').fill('Test Image');
      await page.locator('#field-description').fill('Image description');
      await page
        .locator('input#field-image')
        .setInputFiles(fixturePath('image.png'));
      await expect(page.locator('#field-image-image')).toBeVisible();
    },
  },
  {
    type: 'Link',
    id: 'link',
    fill: async (page) => {
      await page.locator('#field-title').fill('Test Link');
      await page.locator('#field-description').fill('Link description');
      await page.locator('#field-remoteUrl').fill('https://google.com');
    },
  },
  {
    type: 'News Item',
    id: 'news-item',
    fill: (page) => setTitle(page, 'Test News Item'),
  },
  {
    type: 'Page',
    id: 'document',
    fill: (page) => setTitle(page, 'Test Page'),
  },
];

for (const { type, id, fill } of contentTypes) {
  test(`${type} has no a11y violations`, async ({ page }) => {
    await login(page);
    await page.goto(sitePath('/'));
    await page.locator('#toolbar-add').click();
    await page.locator(`#toolbar-add-${id}`).click();
    await fill(page);
    await page.locator('#toolbar-save').click();
    // The title in the editor has the same class, so look for it in the view.
    // The event view has another copy for mobile, which is hidden here.
    await expect(page.locator('#toolbar-save')).toHaveCount(0);
    await expect(
      page.locator('#view .documentFirstHeading').filter({ visible: true }),
    ).toHaveText(`Test ${type}`);
    await expectNoAccessibilityViolations(page);
  });
}
