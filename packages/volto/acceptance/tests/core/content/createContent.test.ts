import { expect, test } from '../../test';
import { createContent } from '../../content';
import { slateLink } from '../../relations';
import { login } from '../../login';
import { sitePath } from '../../site-path';

test.describe('Create content through the REST API', () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
  });

  test('creates a document', async ({ page }) => {
    await createContent(page, {
      contentType: 'Document',
      contentId: 'my-page',
      contentTitle: 'My Page',
    });

    await page.goto(sitePath('/my-page'));
    await expect(page.locator('.documentFirstHeading')).toHaveText('My Page');
    await expect(page).toHaveURL(/\/my-page$/);
  });

  test('creates a document with a child at a path', async ({ page }) => {
    await createContent(page, {
      contentType: 'Document',
      contentId: 'container',
      contentTitle: 'My Container',
    });
    await createContent(page, {
      contentType: 'Document',
      contentId: 'child',
      contentTitle: 'My Child',
      path: '/container',
    });

    await page.goto(sitePath('/container/child'));
    await expect(page.locator('.documentFirstHeading')).toHaveText('My Child');
  });

  test('creates a document with a custom id', async ({ page }) => {
    await createContent(page, {
      contentType: 'Document',
      contentId: 'my-custom-id',
      contentTitle: 'My Page',
    });

    await page.goto(sitePath('/my-custom-id'));
    await expect(page.locator('.documentFirstHeading')).toHaveText('My Page');
  });

  test('creates a news item', async ({ page }) => {
    await createContent(page, {
      contentType: 'News Item',
      contentId: 'my-news-item',
      contentTitle: 'My News Item',
    });

    await page.goto(sitePath('/my-news-item'));
    await expect(page.locator('.documentFirstHeading')).toHaveText(
      'My News Item',
    );
  });

  test('creates a file', async ({ page }) => {
    await createContent(page, {
      contentType: 'File',
      contentId: 'my-file',
      contentTitle: 'My File',
    });

    await page.goto(sitePath('/my-file'));
    await expect(page.locator('.documentFirstHeading')).toHaveText('My File');
    await expect(page.locator('.view-wrapper a')).toHaveAttribute(
      'href',
      sitePath('/my-file/@@download/file'),
    );
  });

  test('creates an image', async ({ page }) => {
    await createContent(page, {
      contentType: 'Image',
      contentId: 'my-image',
      contentTitle: 'My Image',
    });

    await page.goto(sitePath('/my-image'));
    await expect(page.locator('.documentFirstHeading')).toHaveText('My Image');
    await expect(page.locator('.view-wrapper img')).toHaveAttribute(
      'src',
      /\/my-image\/@@images\//,
    );
    await expect(page.locator('.view-wrapper img')).toHaveAttribute(
      'alt',
      'My Image',
    );
  });

  test('creates a document with a link to a file download', async ({
    page,
  }) => {
    await createContent(page, {
      contentType: 'File',
      contentId: 'my-file',
      contentTitle: 'My File',
    });
    await createContent(page, {
      contentType: 'Document',
      contentId: 'my-document',
      contentTitle: 'My Document',
      transition: 'publish',
      bodyModifier: (body) => ({
        ...body,
        blocks: {
          title: { '@type': 'title' },
          link: slateLink('/my-file/@@download/file'),
        },
        blocks_layout: { items: ['title', 'link'] },
      }),
    });
    // Anonymous users get the direct download link.
    await page.context().clearCookies();
    await page.goto(sitePath('/my-document'));
    await expect(page.locator('#page-document a')).toHaveAttribute(
      'href',
      sitePath('/my-file/@@download/file'),
    );
  });
});
