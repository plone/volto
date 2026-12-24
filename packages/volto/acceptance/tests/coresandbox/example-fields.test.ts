import type { Page } from '@playwright/test';
import { expect, test } from '../test';
import { createContent } from '../content';
import { login } from '../login';
import { sitePath } from '../site-path';
import { fillTime, selectOption } from './sandbox';

const CHOICES = 'Choice and Multiple Choice fields';

const openTab = (page: Page, name: string) =>
  page.locator('.formtabs .item').getByText(name, { exact: true }).click();

const value = (page: Page, field: string) =>
  page.locator(`#field-${field} .react-select__value-container`);

/** Saves the new content, and waits until its view shows. */
async function saveNew(page: Page) {
  const created = page.waitForResponse(
    (response) =>
      response.request().method() === 'POST' &&
      response.request().postDataJSON()?.['@type'] === 'example',
  );
  await page.locator('#toolbar-save').click();
  expect((await created).ok()).toBeTruthy();
  await expect(page).toHaveURL(sitePath('/an-example'));
  await expect(page.locator('h1')).toContainText('An Example');
}

test.describe('Fields of the example content type', () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
    await page.goto(sitePath('/add?type=example'));
    await page.locator('#field-title').fill('An Example');
  });

  test('rejects an invalid email address', async ({ page }) => {
    const message = 'Input must be valid email (something@domain.com)';
    await page.locator('#field-email_field').fill('plone');
    await page.locator('#field-email_field').blur();
    await expect(page.locator('.form-error-label')).toContainText(message);
    await page.locator('#toolbar-save').click();
    await expect(page.locator('.toast-inner-content')).toContainText(message);
  });

  test('rejects an invalid URI', async ({ page }) => {
    const message =
      'Input must be valid url (www.something.com or http(s)://www.something.com)';
    await openTab(page, 'Other fields');
    await page.locator('#field-uri_field').fill('plone');
    await page.locator('#field-uri_field').blur();
    await expect(page.locator('.form-error-label')).toContainText(message);
    await page.locator('#toolbar-save').click();
    await expect(page.locator('.toast-inner-content')).toContainText(message);
  });

  test('saves text and number fields', async ({ page }) => {
    await page.locator('#field-description').fill('Volto Coresandbox fixture');
    await openTab(page, 'Number fields');
    await page.locator('#field-int_field').fill('121');
    await page.locator('#field-float_field').fill('121.121');
    await page.locator('#field-float_field').blur();
    await expect(page.locator('.form-error-label')).toHaveCount(0);
    await saveNew(page);
  });

  test('saves a date and time field', async ({ page }) => {
    await openTab(page, 'Date and time fields');
    const date = page.locator('#datetime_field-date');
    await date.pressSequentially('12/24/2026');
    await expect(date).toHaveValue('12/24/2026');
    const time = page.locator('#datetime_field-time');
    await fillTime(page, time, '6:40 AM');
    await expect(time).toHaveValue('6:40 AM');
    await expect(page.locator('.form-error-label')).toHaveCount(0);
    await saveNew(page);
  });

  test('adds and removes the choices of a list field', async ({ page }) => {
    await openTab(page, CHOICES);
    const values = page.locator(
      '#field-list_field .react-select__multi-value__label',
    );
    await selectOption(page, 'list_field', 'Beginner');
    await expect(values).toHaveText(['Beginner']);
    await page
      .locator('#field-list_field .react-select__multi-value__remove')
      .click();
    await expect(values).toHaveCount(0);

    await selectOption(page, 'list_field', 'Advanced');
    await expect(values).toHaveText(['Advanced']);
    await expect(page.locator('.form-error-label')).toHaveCount(0);
    await saveNew(page);
  });

  test('saves a relation', async ({ page }) => {
    const response = await createContent(page, {
      contentType: 'Document',
      contentId: 'related',
      contentTitle: 'Related page',
    });
    // The vocabulary of this field has no titles.
    const { UID } = await response.json();
    await openTab(page, 'Relation fields');
    await selectOption(page, 'relationchoice_field', UID);
    await expect(value(page, 'relationchoice_field')).toHaveText(UID);
    await saveNew(page);
    await expect(page.locator('.relation')).toHaveAttribute(
      'href',
      sitePath('/related'),
    );
  });

  /** The value stays after changing the tab, and after saving. */
  async function expectToKeep(page: Page, field: string, values: string[]) {
    const expectValues = async () => {
      for (const text of values)
        await expect(value(page, field)).toContainText(text);
    };
    await expectValues();
    await openTab(page, 'Date and time fields');
    await expect(page.locator(`#field-${field}`)).toHaveCount(0);
    await openTab(page, CHOICES);
    await expectValues();

    await saveNew(page);
    await page.getByRole('link', { name: 'Edit', exact: true }).click();
    await openTab(page, CHOICES);
    await expectValues();
  }

  test('keeps the value of a select with fixed choices', async ({ page }) => {
    await openTab(page, CHOICES);
    await selectOption(page, 'choice_field', 'One');
    await expectToKeep(page, 'choice_field', ['One']);
  });

  test('keeps and clears the value of a select with a vocabulary', async ({
    page,
  }) => {
    await openTab(page, CHOICES);
    await selectOption(page, 'choice_field_select', 'Folder');
    await expectToKeep(page, 'choice_field_select', ['Folder']);

    await page
      .locator('#field-choice_field_select .react-select__clear-indicator')
      .click();
    await expect(value(page, 'choice_field_select')).not.toContainText(
      'Folder',
    );
  });

  test('keeps and clears the values of a list that accepts new ones', async ({
    page,
  }) => {
    const field = 'list_field_voc_unconstrained';
    await openTab(page, CHOICES);
    await selectOption(page, field, 'Folder');
    await expect(value(page, field)).toContainText('Folder');
    const input = page.locator(`#field-${field} input`).first();
    await input.pressSequentially('RandomTyping');
    await input.press('Enter');
    await expectToKeep(page, field, ['Folder', 'RandomTyping']);

    await page
      .locator(`#field-${field} .react-select__clear-indicator`)
      .click();
    await expect(value(page, field)).not.toContainText('Folder');
  });

  test('searches a huge vocabulary from the third character on', async ({
    page,
  }) => {
    const field = 'list_field_voc_huge';
    await openTab(page, CHOICES);
    const select = page.locator(`#field-${field}`);
    await select.click();
    await expect(select).toContainText('Type text');
    const input = select.locator('input').first();
    await input.pressSequentially('10');
    await expect(select).toContainText('Type text');
    await input.pressSequentially('0');
    await select
      .locator('.react-select__option')
      .getByText('Option 100', { exact: true })
      .click();
    await expectToKeep(page, field, ['Option 100']);

    await select.locator('.react-select__multi-value__remove').click();
    await expect(value(page, field)).not.toContainText('Option 100');
  });

  test('chooses a language by typing its name', async ({ page }) => {
    await openTab(page, 'Other fields');
    const field = page.locator('#field-available_languages');
    await field.click();
    await field.locator('input').first().pressSequentially('Català');
    await expect(
      field.locator('.react-select__option').getByText('Català'),
    ).toBeVisible();
    await page.keyboard.press('Enter');
    await expect(value(page, 'available_languages')).toContainText('Català');
  });
});
