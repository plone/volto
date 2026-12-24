import { expectNoAccessibilityViolations } from '../../accessibility';
import { expect, test } from '../../test';
import { sitePath } from '../../site-path';

// TODO: the login link says "Log in", but its accessible name is "login".
const disabledRules = ['label-content-name-mismatch'];

test.describe('Accessibility Tests', () => {
  test('the front page has no a11y violations', async ({ page }) => {
    await page.goto(sitePath('/'));
    await expect(page.locator('#navigation')).toBeVisible();
    await expectNoAccessibilityViolations(page, {
      // The acceptance site has no example content, so no page title either.
      disabledRules: [...disabledRules, 'page-has-heading-one'],
    });
  });

  test('the contact form has no a11y violations', async ({ page }) => {
    await page.goto(sitePath('/contact-form'));
    await page.locator('#field-name').fill('input');
    await page.locator('#field-from').fill('something@domain.com');
    await page.locator('#field-subject').fill('input');
    await page.locator('#field-message').fill('input');
    await expectNoAccessibilityViolations(page, { disabledRules });
  });
});
