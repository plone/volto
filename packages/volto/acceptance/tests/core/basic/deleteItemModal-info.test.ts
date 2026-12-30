import type { Page } from '@playwright/test';
import { createContent } from '../../content';
import { selectContent } from '../../contents';
import { login } from '../../login';
import { slateLink } from '../../relations';
import { expect, test } from '../../test';
import { sitePath } from '../../site-path';

const FOLDER = '/test-delete-modal';

async function createDocument(
  page: Page,
  id: string,
  title: string,
  path = FOLDER,
) {
  await createContent(page, {
    contentType: 'Document',
    contentId: id,
    contentTitle: title,
    path,
  });
}

async function createDocuments(page: Page, count: number) {
  for (let index = 1; index <= count; index += 1) {
    await createDocument(page, `doc-${index}`, `Doc ${index}`);
  }
}

async function selectAll(page: Page) {
  await page.locator('.contents-table-wrapper thead th').nth(1).click();
  await page
    .locator('.dropdown-popup')
    .getByText('All', { exact: true })
    .click();
}

async function openDeleteModal(page: Page) {
  await page.getByRole('button', { name: 'Delete', exact: true }).click();
  const modal = page.locator('.modal.active');
  await expect(modal.locator('.header')).toBeVisible();
  return modal;
}

test.beforeEach(async ({ page }) => {
  await login(page);
  await createDocument(page, 'test-delete-modal', 'Test Delete Modal', '');
});

test.describe('Selected items info and confirmation messages', () => {
  test('Select all items on current page with more than one page (over 50 items), should show pagination message', async ({
    page,
  }) => {
    test.setTimeout(90_000);
    await createDocuments(page, 55);
    await page.goto(sitePath(`${FOLDER}/contents`));
    await selectAll(page);
    await expect(await openDeleteModal(page)).toContainText(
      'You are about to delete all items in the current pagination of this folder.',
    );
  });

  test('Select all items when there is less than one page, should show folder message', async ({
    page,
  }) => {
    await createDocuments(page, 5);
    await page.goto(sitePath(`${FOLDER}/contents`));
    await selectAll(page);
    await expect(await openDeleteModal(page)).toContainText(
      'You are about to delete all items and all its subitems.',
    );
  });

  test('Select all items using ALL pagination, should show folder message', async ({
    page,
  }) => {
    test.setTimeout(90_000);
    await createDocuments(page, 60);
    await page.goto(sitePath(`${FOLDER}/contents`));
    await page
      .locator('.contents-pagination .right.menu')
      .getByText('All', { exact: true })
      .click();
    await expect(page.locator('#content-core tbody tr')).toHaveCount(60);
    await selectAll(page);
    await expect(await openDeleteModal(page)).toContainText(
      'You are about to delete all items and all its subitems.',
    );
  });

  test('Select some items to delete, should show the selected items in the list with links', async ({
    page,
  }) => {
    await createDocuments(page, 6);
    await page.goto(sitePath(`${FOLDER}/contents`));
    for (const selected of [['doc-1'], ['doc-2', 'doc-3']]) {
      for (const id of selected) await selectContent(page, `${FOLDER}/${id}`);
      const modal = await openDeleteModal(page);
      const links = modal.locator('li > a');
      const expected = selected.includes('doc-1')
        ? ['doc-1']
        : ['doc-1', 'doc-2', 'doc-3'];
      await expect(links).toHaveCount(expected.length);
      for (const [index, id] of expected.entries()) {
        await expect(links.nth(index)).toHaveAttribute(
          'href',
          sitePath(`${FOLDER}/${id}`),
        );
      }
      await modal.getByRole('button', { name: 'Cancel', exact: true }).click();
      await expect(modal).toBeHidden();
    }
  });
});

test.describe('Link integrity info', () => {
  test('Show link integrity check results', async ({ page }) => {
    await createDocument(page, 'first-doc', 'First Doc');
    await createContent(page, {
      contentType: 'Document',
      contentId: 'second-doc',
      contentTitle: 'Second Doc',
      path: FOLDER,
      bodyModifier: (body) => ({
        ...body,
        blocks: {
          title: { '@type': 'title' },
          link: slateLink(`${FOLDER}/first-doc`),
        },
        blocks_layout: { items: ['title', 'link'] },
      }),
    });
    await page.goto(sitePath(`${FOLDER}/contents`));
    await selectContent(page, `${FOLDER}/first-doc`);
    await expect(await openDeleteModal(page)).toContainText(
      /Second Doc.*refers to:.*First Doc/,
    );
  });

  test('Show message that subitems will be deleted (delete one item)', async ({
    page,
  }) => {
    await createDocument(page, 'first-doc', 'First Doc');
    await createDocument(
      page,
      'second-doc',
      'Second Doc',
      `${FOLDER}/first-doc`,
    );
    await page.goto(sitePath(`${FOLDER}/contents`));
    await selectContent(page, `${FOLDER}/first-doc`);
    await expect(await openDeleteModal(page)).toContainText(
      'This item contains subitems. Deleting it will also delete its 1 item inside.',
    );
  });

  test('Show message that subitems will be deleted (delete multiple items)', async ({
    page,
  }) => {
    await createDocument(page, 'first-doc', 'First Doc');
    await createDocument(
      page,
      'second-doc',
      'Second Doc',
      `${FOLDER}/first-doc`,
    );
    await createDocument(page, 'third-doc', 'Third Doc');
    await page.goto(sitePath(`${FOLDER}/contents`));
    await selectAll(page);
    await expect(await openDeleteModal(page)).toContainText(
      'Some items contain subitems. Deleting them will also delete their 1 item inside.',
    );
  });
});
