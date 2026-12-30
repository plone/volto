import { expect, test } from '../../test';
import { sitePath } from '../../site-path';

test('renders and submits the contact form', async ({ page }) => {
  await page.goto(sitePath('/'));
  await page.getByRole('link', { name: 'Contact', exact: true }).click();
  await expect(page).toHaveURL(sitePath('/contact-form'));
  await page.locator('input[name="name"]').fill('Myname');
  await page.locator('input[name="from"]').fill('admin@admin.com');
  await page.locator('input[name="subject"]').fill('Loreum Ipsium');
  await page
    .locator('textarea[name="message"]')
    .fill(
      'Lorem Ipsum is simply dummy text of the printing and typesetting industry.',
    );
  // The acceptance backend has no mail host, so only check that the form posts.
  const sent = page.waitForRequest(
    (request) =>
      request.method() === 'POST' &&
      new URL(request.url()).pathname.endsWith('/@email-notification'),
  );
  await page.locator('button.ui.basic.primary.right.floated.button').click();
  await sent;
});
