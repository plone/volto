import { expect, test } from '../../test';
import { createContent } from '../../content';
import { sitePath } from '../../site-path';
import { loginThroughForm, logoutThroughToolbar } from './auth';

test.describe('Logout Tests', () => {
  test.beforeEach(async ({ page }) => {
    await loginThroughForm(page);
  });

  test('as a registered user I can log out', async ({ page }) => {
    await logoutThroughToolbar(page);
    await page.reload();
    await expect(page.locator('body')).not.toHaveClass(/has-toolbar/);
    await expect(page.locator('#toolbar-personal')).toHaveCount(0);
  });

  test('clears authenticated actions and navigation when the logout landing page is private', async ({
    page,
  }) => {
    await createContent(page, {
      contentType: 'Document',
      contentId: 'private-page',
      contentTitle: 'Private Page',
    });
    await page.goto(sitePath('/private-page'));
    const navigation = page.locator('#navigation');
    await expect(navigation).toContainText('Private Page');
    // Volto exposes its Redux store on the window when the client starts.
    await page.waitForFunction(() => 'store' in window);
    const state = () =>
      page.evaluate(() => {
        const { userSession, actions, navigation } = (
          window as any
        ).store.getState();
        return {
          token: userSession.token,
          user: actions.actions.user.map((action: { id: string }) => action.id),
          navigation: navigation.items,
        };
      });
    await expect.poll(async () => (await state()).user).toContain('logout');

    const denied = page.waitForResponse(
      (response) =>
        /\/private-page\?expand/.test(response.url()) &&
        !response.request().headers().authorization,
    );
    await logoutThroughToolbar(page);
    expect((await denied).status()).toBe(401);
    await expect(page).toHaveURL(/\/private-page\/login(\?|$)/);
    await expect(navigation).not.toContainText('Private Page');
    await expect.poll(state).toEqual({ token: null, user: [], navigation: [] });
  });
});
