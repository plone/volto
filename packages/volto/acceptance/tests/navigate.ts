import type { Page } from '@playwright/test';

/**
 * Goes to a path in the client, as a link does. Then the browser makes the API
 * requests, and `page.route()` can answer them.
 */
export async function navigate(page: Page, path: string) {
  await page.waitForFunction(() => !!(window as any).appHistory);
  await page.evaluate((path) => (window as any).appHistory.push(path), path);
}
