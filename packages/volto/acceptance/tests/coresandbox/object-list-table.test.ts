import type { Page } from '@playwright/test';
import { expect, test } from '../test';
import { createContent } from '../content';
import { login } from '../login';
import { sitePath } from '../site-path';
import { addBlock, openEditor } from './sandbox';

const widget = (page: Page) =>
  page.locator('.objectlist-widget:has(.objectlist-table)');
const rows = (page: Page) => widget(page).locator('.objectlist-table-row');
const modal = (page: Page) => page.locator('.ui.modal.visible.active');

async function openNewItem(page: Page, title: string) {
  await widget(page).getByLabel('Add link').click();
  await modal(page).locator('input[name="title"]').fill(title);
}

async function addItem(page: Page, title: string) {
  await openNewItem(page, title);
  await modal(page).getByRole('button', { name: 'Save' }).click();
  await expect(modal(page)).toHaveCount(0);
}

async function chooseAction(page: Page, number: number, action: string) {
  await widget(page).getByLabel(`Actions for item #${number}`).click();
  await widget(page).getByRole('menuitem', { name: action }).click();
}

test.describe('Object list widget with the table layout', () => {
  test.describe('in a new block', () => {
    test.beforeEach(async ({ page }) => {
      await openEditor(page);
      await addBlock(page, 'testBlockTable');
      await expect(page.locator('#sidebar .objectlist-table')).toBeAttached();
    });

    test('adds an item in the dialog', async ({ page }) => {
      await addItem(page, 'First link');
      await expect(rows(page)).toHaveCount(1);
      await expect(rows(page)).toContainText('First link');
    });

    test('changes nothing when cancelling', async ({ page }) => {
      await openNewItem(page, 'Discarded');
      await modal(page).getByRole('button', { name: 'Cancel' }).click();
      await expect(modal(page)).toHaveCount(0);
      await expect(rows(page)).toHaveCount(0);
    });

    test('moves an item with its menu', async ({ page }) => {
      await addItem(page, 'First');
      await addItem(page, 'Second');
      await chooseAction(page, 2, 'Move up');
      await expect(rows(page).first()).toContainText('Second');
    });

    test('asks for confirmation before removing an item', async ({ page }) => {
      await addItem(page, 'Kept');
      await chooseAction(page, 1, 'Remove');
      await expect(page.getByText('Remove this item?')).toBeVisible();
      await modal(page).getByRole('button', { name: 'Cancel' }).click();
      await expect(modal(page)).toHaveCount(0);
      await expect(rows(page)).toHaveCount(1);

      await chooseAction(page, 1, 'Remove');
      await modal(page).getByRole('button', { name: 'Remove' }).click();
      await expect(rows(page)).toHaveCount(0);
    });
  });

  test('opens the item with errors after a failed save', async ({ page }) => {
    await login(page);
    await createContent(page, {
      contentType: 'Document',
      contentId: 'table-document',
      contentTitle: 'Table document',
      bodyModifier: (body) => ({
        ...body,
        blocks: {
          tbl: {
            '@type': 'testBlockTable',
            tableItems: [{ '@id': 'item-1', href: 'https://example.org' }],
          },
        },
        blocks_layout: { items: ['tbl'] },
      }),
    });
    await page.goto(sitePath('/table-document/edit'));
    await page.locator('.block-editor-testBlockTable').click();
    await expect(rows(page)).toHaveCount(1);
    await page.locator('#toolbar-save').click();

    await expect(modal(page).getByText('Link #1')).toBeVisible();
    await expect(
      modal(page).getByText('Title: Required input is missing.'),
    ).toBeVisible();
  });
});
