import { expect, test } from '../test';
import { save } from '../blocks';
import { createContent } from '../content';
import { login } from '../login';
import { sitePath } from '../site-path';
import { addBlock, openChooser, openEditor, selectOption } from './sandbox';

test.describe('Restricted blocks', () => {
  const button = '.blocks-chooser .mostUsed .button.testBlockConditional';

  test('are offered in the content type that they are for', async ({
    page,
  }) => {
    await openEditor(page, { contentType: 'News Item', id: 'news-item' });
    await addBlock(page, 'testBlockConditional');
  });

  test('are not offered in other content types', async ({ page }) => {
    await openEditor(page);
    await openChooser(page);
    await expect(
      page.locator('.blocks-chooser .mostUsed .button.testBlock'),
    ).toBeVisible();
    await expect(page.locator(button)).toHaveCount(0);
  });

  test('are offered in the path that they are for', async ({ page }) => {
    await createContent(page, {
      contentType: 'Document',
      contentId: 'folder',
      contentTitle: 'Test folder document',
    });
    await openEditor(page, { parent: '/folder' });
    await addBlock(page, 'testBlockConditional');
  });
});

test.describe('Block variations', () => {
  test('can be changed', async ({ page }) => {
    await openEditor(page);
    await addBlock(page, 'testBlock');
    await selectOption(page, 'variation', 'Custom');
    await expect(page.locator('#field-variation')).toContainText('Custom');
  });

  test('are the default ones when the condition is not met', async ({
    page,
  }) => {
    await openEditor(page);
    await addBlock(page, 'testBlockWithConditionalVariations');
    await selectOption(page, 'variation', 'Custom');
    await expect(page.locator('#field-variation')).toContainText('Custom');
  });

  test('are the conditional ones when the condition is met', async ({
    page,
  }) => {
    await openEditor(page, { contentType: 'Event', id: 'event' });
    await addBlock(page, 'testBlockWithConditionalVariations');
    await selectOption(page, 'variation', 'Custom modified variation');
    await expect(page.locator('#field-variation')).toContainText(
      'Custom modified variation',
    );
  });
});

test('renders a block with the default view and edit components', async ({
  page,
}) => {
  const text = 'Colorless green ideas sleep furiously.';
  await openEditor(page);
  await addBlock(page, 'testBlockDefaultView');
  await page.locator('#field-fieldAfterObjectList').fill(text);
  await expect(page.locator('.page-block')).toContainText(text);
  await save(page);
  await expect(page.locator('#page-document')).toContainText(text);
});

test('updates the URL widget when the block changes its data', async ({
  page,
}) => {
  await openEditor(page);
  await addBlock(page, 'inputBlock');
  await page.locator('#input_block').fill('link-test.com');
  await page.locator('#add_link').click();
  await expect(page.locator('#field-url')).toHaveValue('link-test.com');
});

test('renders a slot only when its predicates are true', async ({ page }) => {
  await login(page);
  for (const id of ['document', 'hello']) {
    await createContent(page, {
      contentType: 'Document',
      contentId: id,
      contentTitle: `Test ${id}`,
    });
  }
  const slot = page.getByText('This is a test slot component');

  await page.goto(sitePath('/document'));
  await expect(page.locator('h1')).toHaveText('Test document');
  await expect(slot).toHaveCount(0);

  await page.goto(sitePath('/hello'));
  await expect(page.locator('h1')).toHaveText('Test hello');
  await expect(slot).toBeVisible();
});

test.describe('Listing block variations', () => {
  const text = 'Aenean lacinia bibendum.';

  for (const { variation, shown } of [
    { variation: 'listingBlockVariationWithFullobjectsAndData', shown: true },
    {
      variation: 'listingBlockVariationWithFullobjectsButNoData',
      shown: false,
    },
  ]) {
    test(`${variation} ${shown ? 'renders' : 'does not render'} the blocks of the items`, async ({
      page,
    }) => {
      await openEditor(page);
      await createContent(page, {
        contentType: 'Document',
        contentId: 'newsdoc1',
        contentTitle: 'News 1',
        path: '/document',
        bodyModifier: (body) => ({
          ...body,
          blocks: {
            title: { '@type': 'title' },
            text: {
              '@type': 'slate',
              plaintext: text,
              value: [{ type: 'p', children: [{ text }] }],
            },
          },
          blocks_layout: { items: ['title', 'text'] },
        }),
      });

      await addBlock(page, 'listing');
      const variationField = page.locator('#field-variation');
      await variationField.click();
      await variationField.locator('input').first().fill(variation);
      await page.keyboard.press('Enter');

      // A criterion makes the block request its items.
      const criteria = page.locator('.querystring-widget .fields').first();
      // The input of the select covers its text.
      await page
        .locator('.querystring-widget .fields .react-select__control')
        .filter({ hasText: 'Add criteria' })
        .click();
      await page
        .locator('.react-select__option')
        .getByText('Type', { exact: true })
        .click();
      await criteria.locator('> .field').click();
      const results = page.waitForResponse(
        (response) =>
          response.url().includes('/@querystring-search') && response.ok(),
      );
      await page
        .locator('.react-select__option')
        .getByText('Page', { exact: true })
        .click();
      await results;

      await save(page);
      const listing = page.locator('#page-document .block.listing');
      await expect(listing).toBeAttached();
      if (shown) {
        await expect(listing).toContainText(text);
      } else {
        await page.waitForLoadState('networkidle');
        await expect(listing).not.toContainText(text);
      }
    });
  }
});
