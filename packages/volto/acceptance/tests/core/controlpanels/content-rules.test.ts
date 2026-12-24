import { expect, test } from '../../test';
import { login } from '../../login';
import { sitePath } from '../../site-path';

test('shows workflow states outside the scrolling modal body', async ({
  page,
}) => {
  const ruleTitle = 'Workflow state dropdown test';
  await login(page);
  await page.goto(sitePath('/controlpanel/rules'));
  await page.getByRole('button', { name: 'Add content rule' }).click();
  const form = page.locator('#page-rule-add');
  await form.locator('input[type="text"]').first().fill(ruleTitle);
  await form.locator('.react-select__dropdown-indicator').click();
  await page
    .locator('.react-select__option')
    .getByText('Object modified', { exact: true })
    .click();
  await page.getByRole('button', { name: 'Save', exact: true }).click();

  await page.route('**/@controlpanels/content-rules/*', async (route) => {
    if (route.request().method() !== 'GET') return route.fallback();
    const response = await route.fetch();
    const body = await response.json();
    const condition = body.addable_conditions.find(
      ({ title }: { title: string }) => title === 'Workflow state',
    );
    condition['@schema'].properties.wf_states.items.choices = [
      ['private', 'Private'],
      ['pending', 'Pending review'],
      ['published', 'Published'],
    ];
    await route.fulfill({ response, json: body });
  });
  await page
    .getByRole('row')
    .filter({ hasText: ruleTitle })
    .getByRole('button', { name: 'Configure' })
    .click();

  const conditions = page
    .getByRole('heading', { level: 4, name: /^Condition:/ })
    .locator('..');
  await conditions.locator('.ui.dropdown').click();
  await conditions
    .locator('.item')
    .getByText('Workflow state', { exact: true })
    .click();
  await conditions.getByRole('button', { name: 'Add', exact: true }).click();

  const dialog = page.getByRole('dialog');
  await dialog.locator('#field-wf_states .react-select__control').click();
  await expect(page.locator('.react-select__menu')).toBeVisible();
  await expect(
    page.locator('.scrolling.content .react-select__menu'),
  ).toHaveCount(0);
  await page
    .locator('.react-select__option')
    .filter({ hasText: /^Published/ })
    .click();
  await expect(dialog.locator('#field-wf_states')).toContainText('Published');
  await dialog.getByRole('button', { name: 'Save', exact: true }).click();

  await expect(dialog).toHaveCount(0);
  await expect(
    page.locator('.card').filter({ hasText: 'Workflow state' }),
  ).toBeVisible();
});
