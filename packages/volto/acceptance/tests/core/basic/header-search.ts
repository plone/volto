import type { Page } from '@playwright/test';
import { expect } from '../../test';

// Searches through the search field in the page header.
//
// Distributions place that field differently: VLT keeps it out of view until
// the "Search" toggle opens it (and makes it focusable only then), while
// others show it all the time. Open the toggle only when no field is ready.
export async function searchFromHeader(page: Page, text: string) {
  const header = page.getByRole('banner');
  const search = header
    .getByRole('textbox', { name: 'Search', exact: true })
    .filter({ visible: true })
    .and(page.locator(':not([tabindex="-1"])'));
  const toggle = header
    .locator('.search-button')
    .getByRole('button', { name: 'Search', exact: true })
    .filter({ visible: true });
  // Retry: a header can re-render while the page settles (a distribution may
  // swap in its own header), which detaches the toggle or the field.
  await expect(async () => {
    if ((await search.count()) === 0) {
      await toggle.first().click({ timeout: 1_000 });
    }
    await expect(search).toHaveCount(1, { timeout: 1_000 });
  }).toPass();
  await expect(search).toBeEnabled();
  await search.fill(text);
  await search.press('Enter');
}
