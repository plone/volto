import { expect, test } from '../../test';
import { login } from '../../login';
import { sitePath } from '../../site-path';

test('shows only the fields that Volto supports in the language control panel', async ({
  page,
}) => {
  await login(page);
  await page.goto(sitePath('/controlpanel/language'));
  const main = page.locator('main');
  for (const field of [
    'default_language',
    'available_languages',
    'use_combined_language_codes',
  ]) {
    await expect(main.locator(`.field-wrapper-${field}`)).toBeVisible();
  }
  for (const field of ['always_show_selector', 'display_flags']) {
    await expect(main.locator(`.field-wrapper-${field}`)).toHaveCount(0);
  }
});
