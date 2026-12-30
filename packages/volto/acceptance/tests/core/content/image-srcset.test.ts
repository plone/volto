import { readFile } from 'node:fs/promises';
import type { Locator, Page } from '@playwright/test';
import { createContent } from '../../content';
import { fixturePath } from '../../fixtures';
import { login } from '../../login';
import { expect, test } from '../../test';
import { sitePath } from '../../site-path';

// The Image component adds the original image to the `srcset` only when the
// site defines more scales than the image has: that is, when the image was
// uploaded smaller than the largest scales. It reads the site's scales from the
// `@site` endpoint's `plone.allowed_sizes`, so these tests run against the
// real backend response.
//
// The images are shown through a listing, so the Image component gets the
// catalog's `image_scales`. Those list only the scales smaller than the image,
// while the image's own page lists every scale, capped at the image's width.

/** The widest candidate, in pixels, in the `srcset` of `image`. */
async function widestCandidate(image: Locator) {
  const srcset = (await image.getAttribute('srcset')) ?? '';
  return Math.max(
    ...srcset
      .split(',')
      .map((candidate) => parseInt(candidate.trim().split(/\s+/)[1], 10)),
  );
}

async function createImage(
  page: Page,
  contentId: string,
  filename: string,
  contentType: string,
) {
  const data = await readFile(fixturePath(filename), 'base64');
  await createContent(page, {
    contentType: 'Image',
    contentId,
    contentTitle: contentId,
    path: 'my-page',
    bodyModifier: (body) => ({
      ...body,
      image: {
        data,
        encoding: 'base64',
        filename,
        'content-type': contentType,
      },
    }),
  });
}

test.describe('Image srcset', () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
    // A page that lists its images in the summary variation.
    await createContent(page, {
      contentType: 'Document',
      contentId: 'my-page',
      contentTitle: 'My Page',
      bodyModifier: (body) => ({
        ...body,
        blocks: {
          listing: {
            '@type': 'listing',
            variation: 'summary',
            querystring: {
              query: [
                {
                  i: 'portal_type',
                  o: 'plone.app.querystring.operation.selection.any',
                  v: ['Image'],
                },
                // Only the images inside the page.
                {
                  i: 'path',
                  o: 'plone.app.querystring.operation.string.relativePath',
                  v: '.',
                },
              ],
              sort_on: 'getId',
              sort_order: 'ascending',
            },
          },
        },
        blocks_layout: { items: ['listing'] },
      }),
    });
  });

  test('includes the original image when the image is smaller than the largest scales', async ({
    page,
  }) => {
    // halfdome2022.jpg is 1182px wide, so it has no scale of 1200px and up.
    await createImage(page, 'small-image', 'halfdome2022.jpg', 'image/jpeg');
    await page.goto(sitePath('/my-page'));
    const image = page.locator('.listing-item a[href$="/small-image"] img');
    await expect(image).toHaveAttribute(
      'srcset',
      /\/small-image\/@@images\/image-/,
    );
    // The original is the widest candidate, at its own width.
    await expect.poll(() => widestCandidate(image)).toBe(1182);
  });

  test('leaves the original image out when the image has all the scales', async ({
    page,
  }) => {
    // wide-image.png is 4096px wide, wider than every scale, so it has them
    // all, and the largest scale is enough for any screen.
    await createImage(page, 'wide-image', 'wide-image.png', 'image/png');
    await page.goto(sitePath('/my-page'));
    const image = page.locator('.listing-item a[href$="/wide-image"] img');
    await expect(image).toHaveAttribute(
      'srcset',
      /\/wide-image\/@@images\/image-/,
    );
    await expect.poll(() => widestCandidate(image)).toBeLessThan(4096);
  });
});
