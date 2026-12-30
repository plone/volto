import type { APIRequestContext, Locator, Page } from '@playwright/test';
import { save } from '../../blocks';
import { createContent } from '../../content';
import { login } from '../../login';
import { sitePath } from '../../site-path';
import { expect, test } from '../../test';

const apiURL =
  process.env.API_PATH ||
  `http://${process.env.BACKEND_HOST || '127.0.0.1'}:55001/${process.env.SITE_ID || 'plone'}`;
const headers = {
  Accept: 'application/json',
  Authorization: `Basic ${Buffer.from('admin:secret').toString('base64')}`,
};

async function getJSON(request: APIRequestContext, path: string) {
  const response = await request.get(`${apiURL}${path}`, { headers });
  expect(response.ok()).toBe(true);
  return response.json();
}

type Drag = (
  page: Page,
  handle: Locator,
  target: Locator,
  edge: 'top' | 'left',
) => Promise<void>;

/** The items are in this order in the page. */
async function expectOrder(items: Locator, ids: string[]) {
  await expect(items).toHaveCount(ids.length);
  for (const [index, id] of ids.entries()) {
    await expect(items.nth(index)).toHaveAttribute('data-drag-item', id);
  }
}

const dragWith: Record<'mouse' | 'keyboard', Drag> = {
  // Drops before the target: on its upper or left part.
  mouse: async (page, handle, target, edge) => {
    const { width, height } = (await target.boundingBox())!;
    await handle.dragTo(target, {
      targetPosition:
        edge === 'top'
          ? { x: width / 2, y: height / 4 }
          : { x: width / 4, y: height / 2 },
    });
  },
  // Takes the place of the target.
  keyboard: async (page, handle, target) => {
    await handle.press('Enter');
    // React Aria announces it when the drag has started.
    await expect(page.locator('[data-live-announcer]')).toContainText(
      'Started dragging',
    );
    await expect(async () => {
      await page.keyboard.press('Tab');
      await expect(target).toBeFocused({ timeout: 200 });
    }).toPass({ intervals: [0] });
    await page.keyboard.press('Enter');
    // The focus stays on the handle. It's soft, so that saving is checked too.
    await expect.soft(handle).toBeFocused();
  },
};

for (const [mode, drag] of Object.entries(dragWith)) {
  test.describe(`Drag and drop with the ${mode}`, () => {
    let pageErrors: string[] = [];

    test.beforeEach(async ({ page }) => {
      pageErrors = [];
      page.on('pageerror', (error) => pageErrors.push(error.message));
      await login(page);
    });

    test.afterEach(() => {
      expect(pageErrors).toEqual([]);
    });

    test('Reorders blocks', async ({ page }) => {
      const texts = ['First', 'Second', 'Third'];
      await createContent(page, {
        contentType: 'Document',
        contentId: 'my-page',
        contentTitle: 'My Page',
        bodyModifier: (body) => ({
          ...body,
          blocks: {
            title: { '@type': 'title' },
            ...Object.fromEntries(
              texts.map((text) => [
                text,
                {
                  '@type': 'slate',
                  plaintext: text,
                  value: [{ type: 'p', children: [{ text }] }],
                },
              ]),
            ),
          },
          blocks_layout: { items: ['title', ...texts] },
        }),
      });
      await page.goto(sitePath('/my-page/edit'));

      const blocks = page.locator('.block-editor-slate');
      await expect(blocks).toHaveText(texts);
      // The handle shows only in the selected block.
      const third = page.locator('[data-drag-item="Third"]');
      await third.locator('[contenteditable="true"]').click();
      await drag(
        page,
        third.locator('.drag.handle'),
        page.locator('[data-drag-item="First"]'),
        'top',
      );
      await expectOrder(blocks, ['Third', 'First', 'Second']);

      await save(page);
      const content = await getJSON(page.request, '/my-page');
      expect(content.blocks_layout.items).toEqual([
        'title',
        'Third',
        'First',
        'Second',
      ]);
      await expect(page.locator('#page-document p')).toHaveText([
        'Third',
        'First',
        'Second',
      ]);
    });

    test('Reorders the items of an object list', async ({ page }) => {
      const facets = ['Alpha', 'Beta', 'Gamma'].map((title) => ({
        '@id': title,
        title,
        field: { label: 'Type', value: 'portal_type' },
        type: 'checkboxFacet',
      }));
      await createContent(page, {
        contentType: 'Document',
        contentId: 'my-page',
        contentTitle: 'My Page',
        bodyModifier: (body) => ({
          ...body,
          blocks: {
            title: { '@type': 'title' },
            search: { '@type': 'search', query: {}, facets },
          },
          blocks_layout: { items: ['title', 'search'] },
        }),
      });
      await page.goto(sitePath('/my-page/edit'));
      // A click in the middle of the block would hit one of its controls.
      await page
        .locator('.block-editor-search')
        .click({ position: { x: 5, y: 5 } });

      const items = page.locator('#sidebar [data-drag-item]');
      await expectOrder(items, ['Alpha', 'Beta', 'Gamma']);
      const gamma = page.locator('#sidebar [data-drag-item="Gamma"]');
      await gamma.scrollIntoViewIfNeeded();
      await drag(
        page,
        gamma.locator('.drag.handle'),
        page.locator('#sidebar [data-drag-item="Alpha"]'),
        'top',
      );
      await expectOrder(items, ['Gamma', 'Alpha', 'Beta']);

      await save(page);
      const content = await getJSON(page.request, '/my-page');
      expect(
        content.blocks.search.facets.map(
          (facet: { title: string }) => facet.title,
        ),
      ).toEqual(['Gamma', 'Alpha', 'Beta']);
    });

    test.describe('in the schema of a content type', () => {
      let typeURL: string;

      // The backend reset keeps the changes to a schema, so each test has its
      // own content type.
      test.beforeEach(async ({ page }) => {
        const type = `dnd_${Date.now()}`;
        typeURL = `${apiURL}/@types/${type}`;
        for (const [url, data] of [
          [`${apiURL}/@controlpanels/dexterity-types`, { title: type }],
          [typeURL, { factory: 'Text line (String)', title: 'Alpha' }],
          [typeURL, { factory: 'Text line (String)', title: 'Beta' }],
          [typeURL, { factory: 'Text line (String)', title: 'Gamma' }],
          [typeURL, { factory: 'fieldset', title: 'One' }],
          [typeURL, { factory: 'fieldset', title: 'Two' }],
        ] as const) {
          const response = await page.request.post(url, { headers, data });
          expect(response.ok()).toBe(true);
        }
        await page.goto(
          sitePath(`/controlpanel/dexterity-types/${type}/schema`),
        );
      });

      async function saveSchema(page: Page) {
        const saved = page.waitForResponse(
          (response) =>
            response.request().method() === 'PUT' &&
            response.url().includes('/@types/dnd_'),
        );
        await page.locator('#toolbar-save').click();
        const response = await saved;
        expect(response.ok()).toBe(true);
        return response.request().postDataJSON().fieldsets as { id: string }[];
      }

      test('Reorders fields', async ({ page }) => {
        const fields = page.locator(
          ['alpha', 'beta', 'gamma']
            .map((id) => `[data-drag-item="${id}"]`)
            .join(),
        );
        await expectOrder(fields, ['alpha', 'beta', 'gamma']);
        // The whole field is the handle. A pointer takes it by the grip icon,
        // because a press on its input doesn't start a drag.
        const gamma = page.locator('[data-drag-item="gamma"]');
        await drag(
          page,
          mode === 'mouse' ? gamma.locator('.drag.handle') : gamma,
          page.locator('[data-drag-item="alpha"]'),
          'top',
        );
        await expectOrder(fields, ['gamma', 'alpha', 'beta']);

        await saveSchema(page);
        const response = await page.request.get(typeURL, { headers });
        const [defaultFieldset] = (await response.json()).fieldsets as {
          fields: string[];
        }[];
        expect(
          defaultFieldset.fields.filter((field) =>
            ['alpha', 'beta', 'gamma'].includes(field),
          ),
        ).toEqual(['gamma', 'alpha', 'beta']);
      });

      test('Sends the new order of fieldsets, which are in a row', async ({
        page,
      }) => {
        const two = page.locator('[data-drag-item="two"]');
        await drag(
          page,
          two.locator('.drag.handle'),
          page.locator('[data-drag-item="one"]'),
          'left',
        );
        await expectOrder(
          page.locator('[data-drag-item="one"], [data-drag-item="two"]'),
          ['two', 'one'],
        );

        // It checks the request, because plone.restapi doesn't store a new
        // order of fieldsets.
        const ids = (await saveSchema(page)).map((fieldset) => fieldset.id);
        expect(ids.indexOf('two')).toBe(ids.indexOf('one') - 1);
      });
    });
  });
}
