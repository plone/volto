import { createContent } from '../../content';
import { login } from '../../login';
import { expect, test } from '../../test';
import { setRegistry } from '../../registry';
import { sitePath } from '../../site-path';

test('adds a comment and a reply to a page', async ({ page }) => {
  await login(page);
  await setRegistry(
    page,
    'plone.app.discussion.interfaces.IDiscussionSettings.globally_enabled',
    true,
  );
  await createContent(page, {
    contentType: 'Document',
    contentId: 'my-page',
    contentTitle: 'My Page',
    allow_discussion: true,
  });
  await page.goto(sitePath('/my-page'));

  await page.locator('textarea#field-comment').fill('This is a comment');
  await page.locator('button[type="submit"]').click();
  await expect(page.getByText('This is a comment')).toBeVisible();
  await expect(page.getByLabel('Delete', { exact: true })).toHaveText('Delete');

  await page.getByLabel('Reply', { exact: true }).click();
  const reply = page.locator('[id^="reply-place-"]');
  await reply.locator('textarea#field-comment').fill('This is a reply');
  await reply.locator('button[type="submit"]').click();
  await expect(page.getByText('This is a reply')).toBeVisible();
});
