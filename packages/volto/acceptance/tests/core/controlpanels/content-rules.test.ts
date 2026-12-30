import type { Page } from '@playwright/test';
import { createContent } from '../../content';
import { expect, test } from '../../test';
import { login } from '../../login';
import { sitePath } from '../../site-path';

const path = sitePath('/controlpanel/content-rules');

/** Fills the dialog for a new rule, which then shows the rule's page. */
async function fillRule(page: Page, name: string) {
  const dialog = page.getByRole('dialog', { name: 'Add rule' });
  await dialog.getByRole('textbox', { name: 'Name' }).fill(name);
  await dialog.getByRole('button', { name: /When$/ }).click();
  await page
    .getByRole('option', { name: 'Content is changed', exact: true })
    .click();
  return dialog;
}

test.describe('Content rules control panel', () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
  });

  test('adds a rule with a condition and an action, and deletes it', async ({
    page,
  }) => {
    // The old URL goes to the new control panel
    await page.goto(sitePath('/controlpanel/rules'));
    await expect(page).toHaveURL(path);
    await page.getByRole('button', { name: 'Add rule' }).click();
    const dialog = await fillRule(page, 'Tell the editors');
    await dialog.getByRole('button', { name: /Where$/ }).click();
    await page.getByRole('option', { name: 'Whole site' }).click();
    await dialog.getByRole('button', { name: 'Create rule' }).click();
    await expect(
      page.getByRole('heading', { name: 'Tell the editors', level: 1 }),
    ).toBeVisible();

    await page.getByRole('button', { name: 'Add condition' }).click();
    await page.getByRole('menuitem', { name: /^File Extension/ }).click();
    const condition = page.getByRole('dialog', { name: 'File Extension' });
    await condition.getByRole('textbox').fill('pdf');
    await condition.getByRole('button', { name: 'Add', exact: true }).click();
    await expect(condition).toHaveCount(0);
    await expect(
      page.getByRole('region', { name: 'If', exact: true }),
    ).toContainText('pdf');

    await page.getByRole('button', { name: 'Add action' }).click();
    await page.getByRole('menuitem', { name: /^Notify user/ }).click();
    const action = page.getByRole('dialog', { name: 'Notify user' });
    await action.getByRole('textbox').first().fill('A file changed');
    await action.getByRole('button', { name: 'Add', exact: true }).click();
    await expect(action).toHaveCount(0);
    await expect(page.getByRole('region', { name: 'Then' })).toContainText(
      'A file changed',
    );

    await page.getByText('Rule is on', { exact: true }).click();
    await expect(
      page.getByRole('switch', { name: 'Rule is on' }),
    ).toBeChecked();

    await page.reload();
    await expect(
      page.getByRole('switch', { name: 'Rule is on' }),
    ).toBeChecked();
    await page.getByRole('button', { name: 'Delete rule' }).click();
    await page
      .getByRole('alertdialog')
      .getByRole('button', { name: /^Delete/ })
      .click();
    await expect(page).toHaveURL(path);
    await expect(page.getByText('There are no rules yet.')).toBeVisible();
  });

  test('adds a rule to a folder', async ({ page }) => {
    await createContent(page, {
      contentType: 'Document',
      contentId: 'blog',
      contentTitle: 'Blog',
    });
    await page.goto(sitePath('/blog/rules'));
    await expect(
      page.getByRole('heading', { name: 'Rules in Blog' }),
    ).toBeVisible();
    await page.getByRole('button', { name: 'New rule here' }).click();
    const dialog = await fillRule(page, 'Watch the blog');
    await dialog.getByRole('button', { name: 'Create rule' }).click();
    await page
      .getByRole('region', { name: 'Where' })
      .getByRole('link', { name: 'Blog' })
      .click();

    await expect(page).toHaveURL(sitePath('/blog/rules'));
    await expect(
      page.getByRole('link', { name: 'Watch the blog' }),
    ).toBeVisible();
  });
});
