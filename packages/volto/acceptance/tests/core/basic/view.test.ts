import type { Page } from '@playwright/test';
import { login } from '../../login';
import { expect, test } from '../../test';
import { sitePath } from '../../site-path';

async function changeView(page: Page, name: string) {
  const display = page.locator('.react-select-container', {
    has: page.locator('input[name="display-select"]'),
  });
  await display.locator('.react-select__control').click();
  const saved = page.waitForResponse(
    (response) =>
      response.request().method() === 'PATCH' &&
      new URL(response.url()).pathname.endsWith('/events'),
  );
  await display
    .locator('.react-select__option')
    .getByText(name, { exact: true })
    .click();
  expect((await saved).ok()).toBeTruthy();
}

for (const name of ['Listing', 'Summary', 'Tabular', 'Album']) {
  test(`As editor I can change the view to ${name} View`, async ({ page }) => {
    await login(page);
    await page.goto(sitePath('/events'));
    await page.locator('#toolbar-more').click();
    await changeView(page, `${name} view`);
    await page.goto(sitePath('/events'));
    await expect(page.locator('main')).toContainText('Event');
    await page.locator('#toolbar-more').click();
    await expect(page.locator('.toolbar-content')).toContainText(
      `${name} view`,
    );
  });
}
