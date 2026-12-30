import { expect, test } from '../../test';
import { sitePath } from '../../site-path';

test('a backend view that is not content shows the not found page', async ({
  page,
}) => {
  const response = await page.goto(sitePath('/accessibility-info'));
  expect(response?.status()).toBe(404);
  await expect(page.locator('body')).toHaveClass(/page-not-found/);
  await expect(page.locator('h1')).toContainText(
    'This page does not seem to exist…',
  );
});
