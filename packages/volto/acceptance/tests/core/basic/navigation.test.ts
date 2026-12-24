import { expect, test } from '../../test';
import { createContent } from '../../content';
import { login } from '../../login';
import { logoutThroughToolbar } from './auth';
import { sitePath } from '../../site-path';

test.describe('Navigation', () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
    await createContent(page, {
      contentType: 'Document',
      contentId: 'my-page',
      contentTitle: 'My Page',
    });
    await page.goto(sitePath('/'));
  });

  test('a private page disappears from navigation after logout', async ({
    page,
  }) => {
    const privatePage = page
      .locator('#navigation')
      .getByRole('link', { name: 'My Page', exact: true });
    await expect(privatePage).toBeVisible();
    await logoutThroughToolbar(page);
    await expect(privatePage).toHaveCount(0);
  });
});

test.describe('Navigation menu', () => {
  test.describe('menu hamburger', () => {
    for (const { name, width, height, direction } of [
      { name: 'iphone-xr', width: 414, height: 896, direction: 'column' },
      { name: 'ipad-mini', width: 768, height: 1024, direction: 'row' },
    ]) {
      test(name, async ({ page }) => {
        await page.goto(sitePath('/'));
        await page.setViewportSize({ width, height });
        const navigation = page.locator('#navigation');
        const open = navigation.getByRole('button', { name: 'Open menu' });
        const close = navigation.getByRole('button', { name: 'Close menu' });
        await expect(open).toBeVisible();
        await open.click();
        await expect(close).toBeInViewport({ ratio: 1 });
        await expect(
          navigation.locator('.mobile-menu').getByRole('link', {
            name: 'Home',
            exact: true,
          }),
        ).toHaveClass(/active/);
        await expect(page.locator('body')).toHaveCSS('overflow', 'hidden');
        await expect(navigation.locator('.mobile-menu .ui.menu')).toHaveCSS(
          'flex-direction',
          direction,
        );
      });
    }
  });
});
