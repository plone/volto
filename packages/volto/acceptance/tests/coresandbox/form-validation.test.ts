import type { Page } from '@playwright/test';
import { expect, test } from '../test';
import { clickSlateButton, selectText } from '../core/blocks/editor-actions';
import { login } from '../login';
import { navigate } from '../navigate';
import { sitePath } from '../site-path';
import { addBlock, fillTime, openEditor } from './sandbox';

async function openForm(page: Page) {
  await login(page);
  await page.goto(sitePath('/'));
  // The rich text widget does not render on the server.
  await navigate(page, '/form');
}

const errorLabel = (page: Page) => page.locator('.form-error-label');

for (const { name, open } of [
  {
    name: 'a form',
    open: openForm,
  },
  {
    name: 'a form block',
    open: async (page: Page) => {
      await openEditor(page);
      await addBlock(page, 'testformBlock');
    },
  },
]) {
  test.describe(`Validation in ${name}`, () => {
    test.beforeEach(async ({ page }) => {
      await open(page);
    });

    for (const { field, value, message } of [
      {
        field: 'email',
        value: 'plone',
        message: 'Input must be valid email (something@domain.com)',
      },
      {
        field: 'url',
        value: 'plone',
        message:
          'Input must be valid url (www.something.com or http(s)://www.something.com)',
      },
      {
        field: 'id',
        value: 'Plone',
        message:
          'Only 7-bit bytes characters are allowed. Cannot contain uppercase letters, special characters: <, >, &, #, /, ?, or others that are illegal in URLs. Cannot start with: _, aq_, @@, ++. Cannot end with __. Cannot be: request,contributors, ., .., "". Cannot contain new lines.',
      },
    ]) {
      test(`rejects an invalid ${field}`, async ({ page }) => {
        const input = page.locator(`#test-form #field-${field}`);
        await input.click();
        await input.pressSequentially(value);
        await input.blur();
        await expect(
          errorLabel(page).filter({ hasText: message }),
        ).toBeVisible();
      });
    }

    test('accepts text, a date, and a time', async ({ page }) => {
      const text = page.locator('#field-textline');
      await text.click();
      await text.pressSequentially('Volto Coresandbox fixture');
      await expect(text).toHaveValue('Volto Coresandbox fixture');
      const date = page.locator('#datetime-date');
      await date.pressSequentially('12/24/2026');
      await expect(date).toHaveValue('12/24/2026');
      const time = page.locator('#datetime-time');
      await fillTime(page, time, '6:40 AM');
      await expect(time).toHaveValue('6:40 AM');
      await page.getByText('Enter Date/Time').first().click();
      await expect(errorLabel(page)).toHaveCount(0);
    });

    test('formats rich text', async ({ page }) => {
      const editor = page.locator('.slate_wysiwyg_box [contenteditable=true]');
      await editor.click();
      await editor.pressSequentially('Plone');
      for (const [button, tag] of [
        ['Bold', 'strong'],
        ['Italic', 'em'],
      ]) {
        await selectText(page, editor, 'Plone');
        await clickSlateButton(page, button);
        await expect(editor.locator(tag)).toHaveText('Plone');
      }
    });

    test('shows an error for a missing required field', async ({ page }) => {
      await page.locator('#field-textline').click();
      await page
        .locator('#field-textline')
        .pressSequentially('Volto Coresandbox fixture');
      await page.locator('#field-email').click();
      await page.locator('#field-email').pressSequentially('plone@org.com');
      await page.locator('#field-password').click();
      await page.locator('#field-email').click();
      await expect(
        errorLabel(page).filter({ hasText: 'Required input is missing.' }),
      ).toBeVisible();
      await expect(
        page.locator('.ui.icon.negative.attached.message > .content'),
      ).toBeVisible();
    });
  });
}

test('chooses internal content in a form', async ({ page }) => {
  await openForm(page);
  const field = page.locator('.objectbrowser-field > .selected-values');
  await field.click();
  const browser = page.locator('aside');
  await browser.locator('.breadcrumbs .home-icon').click();
  await browser.locator('li').last().click();
  await expect(field.locator('> div.ui.label')).toBeVisible();
});
