import type { Page } from '@playwright/test';
import { expect, test } from '../../test';
import { createContent } from '../../content';
import { login } from '../../login';
import { addBlockFromSlashMenu } from '../../blocks';
import { sitePath } from '../../site-path';

test.beforeEach(async ({ page }, testInfo) => {
  const sorted =
    testInfo.title === 'Search block - test on edit sort on and sort order';
  for (const [id, title, type, year] of [
    ['my-page', 'My page', 'Document', 2025],
    ['my-folder', 'My Folder', 'Document', 2024],
    ['my-event', 'My Event', 'Event', 2023],
  ] as const) {
    await createContent(page, {
      contentType: type,
      contentId: id,
      contentTitle: title,
      bodyModifier: (body) =>
        sorted
          ? {
              ...body,
              effective: `${year}-01-01T08:00:00`,
              expires: `${year}-12-31T08:00:00`,
            }
          : body,
    });
  }
  await login(page);
  await page.goto(sitePath('/'));
});
async function addSearch(page: Page) {
  await page.locator('#toolbar-add').click();
  await page.locator('#toolbar-add-document').click();
  await page
    .locator('.block.title [contenteditable=true]')
    .fill('My Search Page');
  await addBlockFromSlashMenu(page, 'search');
  const query = page.locator('#default-query-0-query');
  await query.locator('.react-select__value-container').click();
  await query
    .locator('.react-select__option')
    .getByText('Type', { exact: true })
    .click();
  for (const type of ['Page', 'Folder', 'Event']) {
    const row = query.locator('.fields').first();
    await row.locator(':scope > .field').click();
    await row
      .locator('.react-select__option')
      .getByText(type, { exact: true })
      .click();
  }
}
// The three items above, and the `events`, `news` and `Members` folders that
// the site comes with.
const ALL_RESULTS = 6;
// The text `Event` finds `My Event` and the `Events` folder.
const EVENT_RESULTS = 2;
async function expectResults(page: Page, count: number) {
  await expect(page.locator('.search-details')).toHaveText(
    new RegExp(`Search results: ${count}$`),
  );
}
async function saveSearch(page: Page) {
  await page.locator('#toolbar-save').click();
  await expect(page).toHaveURL(sitePath('/my-search-page'));
  await expectResults(page, ALL_RESULTS);
}
async function searchQuery(page: Page) {
  return JSON.parse(new URL(page.url()).searchParams.get('query') || '[]') as {
    i: string;
    o: string;
    v: unknown;
  }[];
}
async function expectTextQuery(page: Page, value: string) {
  await expect
    .poll(async () =>
      (await searchQuery(page)).find((q) => q.i === 'SearchableText'),
    )
    .toEqual({ i: 'SearchableText', o: 'paqo.string.contains', v: value });
}
async function facet(page: Page, field: string, title: string, type: string) {
  await page.locator('.add-item-button-wrapper > button').click();
  await page
    .locator('[id^="field-field-1-"] .react-select__value-container')
    .click();
  await page
    .locator('.react-select__option')
    .getByText(field, { exact: true })
    .click();
  await page.locator('[id^="field-title-0-"]').fill(title);
  await page.locator('[id^="field-type-2-"]').click();
  await page
    .locator('.react-select__option')
    .getByText(type, { exact: true })
    .click();
}
test('Search block - test checkbox facet', async ({ page }) => {
  await addSearch(page);
  await facet(page, 'Type', 'Type', 'Checkbox');
  await saveSearch(page);
  const checkboxes = page.locator('.checkbox-facet');
  await checkboxes.locator('label').getByText('Event', { exact: true }).click();
  await expect(
    page.locator('.searchBlock-facets').getByText('My Event', { exact: true }),
  ).toBeVisible();
  await expectResults(page, 1);
  await expect
    .poll(async () =>
      (await searchQuery(page)).some(
        (q) =>
          q.i === 'portal_type' &&
          (q.v === 'Event' || JSON.stringify(q.v) === '["Event"]'),
      ),
    )
    .toBe(true);
  // The original scenario asserts that this repeated click retains the Event query.
  await checkboxes.locator('label').getByText('Event', { exact: true }).click();
  await expectResults(page, 1);
  await expect
    .poll(async () =>
      (await searchQuery(page)).find(
        (q) => q.i === 'portal_type' && q.v === 'Event',
      ),
    )
    .toEqual({ i: 'portal_type', o: 'paqo.selection.is', v: 'Event' });
  await checkboxes
    .locator('label')
    .getByText('Folder', { exact: true })
    .click();
  await checkboxes.locator('label').getByText('Page', { exact: true }).click();
  const url =
    '/my-search-page?query=' +
    encodeURIComponent(
      JSON.stringify([
        { i: 'portal_type', o: 'paqo.list.contains', v: ['Event'] },
      ]),
    );
  await page.goto(sitePath(url));
  await page.reload();
  await expectResults(page, 1);
  await page.goto(sitePath('/'));
  await page.goto(sitePath(url));
  await expectResults(page, 1);
  await page.reload();
  await expectResults(page, 1);
});
test('Search block - test date range facet', async ({ page }) => {
  await addSearch(page);
  await facet(page, 'Effective date', 'Effective date', 'Date Range');
  await saveSearch(page);
  await expect(page.locator('.facets')).toContainText('Effective date');
});
test('Search block - test live searchbox', async ({ page }) => {
  await addSearch(page);
  await saveSearch(page);
  const input = page.locator('.search-wrapper .search-input input');
  const requests: string[] = [];
  page.on('request', (request) => {
    if (request.url().includes('/@querystring-search'))
      requests.push(request.url());
  });
  await input.fill('Event');
  await expectTextQuery(page, 'Event');
  await expect(
    page.locator('#page-document .listing-item a').first(),
  ).toHaveAttribute('href', sitePath('/my-event'));
  expect(requests).toHaveLength(1);
  requests.length = 0;
  await input.press('Backspace');
  await expectTextQuery(page, 'Even');
  await expectResults(page, EVENT_RESULTS);
  expect(requests).toHaveLength(1);
  await input.fill('');
  await expectResults(page, ALL_RESULTS);
  await expect
    .poll(async () =>
      (await searchQuery(page)).some((q) => q.i === 'SearchableText'),
    )
    .toBe(false);
  await input.fill('Event');
  await expectTextQuery(page, 'Event');
  await expectResults(page, EVENT_RESULTS);
  await input.press('ControlOrMeta+A');
  await input.press('Delete');
  await expectResults(page, ALL_RESULTS);
});
test('Search block - test searchbox', async ({ page }) => {
  await addSearch(page);
  await saveSearch(page);
  const input = page.locator('.search-wrapper .search-input input');
  await input.fill('Event');
  await expectTextQuery(page, 'Event');
  await expectResults(page, EVENT_RESULTS);
  await expect(
    page.locator('#page-document .listing-item a').first(),
  ).toHaveAttribute('href', sitePath('/my-event'));
  await input.press('Backspace');
  await expectTextQuery(page, 'Even');
  await expectResults(page, EVENT_RESULTS);
  await input.pressSequentially('Event');
  await expectTextQuery(page, 'EvenEvent');
  await expectResults(page, 0);
  expect(
    (await searchQuery(page)).find((q) => q.i === 'portal_type')?.v,
  ).toEqual(['Document', 'Folder', 'Event']);
  expect((await searchQuery(page)).find((q) => q.i === 'portal_type')?.o).toBe(
    'paqo.selection.any',
  );
  expect(new URL(page.url()).searchParams.get('sort_order')).toBe('ascending');
});
test('Search block - test on edit sort on and sort order', async ({ page }) => {
  await addSearch(page);
  await page.locator('label[for="field-sort_order_boolean-2-query"]').click();
  await expect(page.locator('.listing-item').first()).toContainText('My page');
  const sort = page.locator('#select-listingblock-sort-on');
  await sort.click();
  await page
    .locator('.react-select__option')
    .getByText('Effective date', { exact: true })
    .click();
  await expect(page.locator('.listing-item').first()).toContainText('My page');
  await saveSearch(page);
});

async function openSearchPage(page: Page) {
  await page.locator('#toolbar-save').click();
  await expect(page).toHaveURL(sitePath('/my-search-page'));
}
async function sortListingOn(page: Page, index: string) {
  await page.locator('#select-listingblock-sort-on').click();
  await page
    .locator('.react-select__option')
    .getByText(index, { exact: true })
    .click();
}
async function showSortOn(page: Page, option?: string) {
  await page.locator('.field-wrapper-showSortOn .wrapper .ui label').click();
  if (!option) return;
  await page.locator('#field-sortOnOptions').click();
  await page
    .locator('#field-sortOnOptions .react-select__option')
    .getByText(option, { exact: true })
    .click();
}
async function expectSortOrderButtons(page: Page) {
  for (const title of ['Ascending', 'Descending']) {
    await expect(
      page.locator(`#page-document button[title="${title}"]`),
    ).toBeVisible();
  }
}
test('Search block - test on select 1 sort on in listing criteria sort on', async ({
  page,
}) => {
  await addSearch(page);
  await sortListingOn(page, 'Effective date');
  await showSortOn(page);
  await openSearchPage(page);
  await expect(page.locator('span.sorted-label')).toHaveText(
    'Sorted onEffective date',
  );
  await expect(page.locator('span.sorted-label-value')).toHaveText(
    'Effective date',
  );
  await expectSortOrderButtons(page);
});
for (const { title, criteria } of [
  { title: 'only one sort on option', criteria: undefined },
  {
    title: 'both listing sort on and sort on options',
    criteria: 'Order in folder',
  },
]) {
  test(`Search block - test on select ${title}`, async ({ page }) => {
    await addSearch(page);
    if (criteria) await sortListingOn(page, criteria);
    await showSortOn(page, 'Effective date');
    await openSearchPage(page);
    await expect(page.locator('.sort-label')).toHaveText('Sort on');
    const select = page.locator(
      '.search-sort-on .search-react-select-container',
    );
    await select.click();
    await page.getByText('Effective date', { exact: true }).last().click();
    await expect(select).toContainText('Effective date');
    if (criteria) {
      await select.click();
      await expect(select).toContainText(criteria);
    }
    await expectSortOrderButtons(page);
  });
}
