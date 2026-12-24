import type { Locator, Page } from '@playwright/test';
import { expect } from '../../test';
import { addBlockFromSlashMenu } from '../../blocks';

export async function chooseBlock(
  page: Page,
  type: string,
  label: string,
  section = 'mostUsed',
) {
  // The button does nothing until the form is ready.
  await expect(async () => {
    await page.locator('.block-add-button').first().click({ force: true });
    await expect(page.locator('.blocks-chooser')).toBeVisible({
      timeout: 1000,
    });
  }).toPass();
  if (section === 'text' || section === 'common')
    await page
      .locator('.blocks-chooser .title')
      .getByText(section === 'text' ? 'Text' : 'Common', { exact: true })
      .click();
  await page
    .locator(`.blocks-chooser .${section} .button.${type}`)
    .getByText(label, { exact: true })
    .click();
  await expect(page.locator('.blocks-chooser')).toBeHidden();
}

/** Selects `text`, which must be in one text node, and opens the toolbar. */
export async function selectText(page: Page, editor: Locator, text: string) {
  await expect(async () => {
    await setDOMSelection(editor, text, 'select');
    await expect(editor.locator('.highlight-selection')).toHaveText(text, {
      timeout: 1000,
    });
  }).toPass();
  await waitForSlateSelection(page);
}

/** Puts the cursor right before `text`. */
export async function setCursorBefore(editor: Locator, text: string) {
  await editor.click();
  await setDOMSelection(editor, text, 'before');
  await waitForSlateSelection(editor.page());
}

// The editor saves the selection for its toolbar on a debounced event, which
// leaves nothing in the DOM to wait for.
async function waitForSlateSelection(page: Page) {
  await page.waitForTimeout(300);
}

async function setDOMSelection(
  editor: Locator,
  text: string,
  mode: 'select' | 'before',
) {
  await editor.evaluate(
    (element, { text, mode }) => {
      const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
      let node = walker.nextNode();
      while (node) {
        const start = node.textContent?.indexOf(text) ?? -1;
        if (start !== -1) {
          const end = mode === 'select' ? start + text.length : start;
          window.getSelection()?.setBaseAndExtent(node, start, node, end);
          return;
        }
        node = walker.nextNode();
      }
      throw new Error(`Cannot find the text "${text}"`);
    },
    { text, mode },
  );
}

export async function clickSlateButton(page: Page, title: string) {
  await page
    .locator('.slate-inline-toolbar')
    .getByTitle(title, { exact: true })
    .click();
}

export async function addTextLink(page: Page, editor: Locator, href: string) {
  await editor.click();
  await editor.pressSequentially('Colorless green ideas sleep furiously.');
  await selectText(page, editor, 'furiously');
  await clickSlateButton(page, 'Add link');
  const input = page.locator('.slate-toolbar .link-form-container input');
  await input.pressSequentially(href);
  await input.press('Enter');
  await expect(editor.locator('a')).toHaveText('furiously');
  await expect(editor.locator('a')).toHaveAttribute('href', href);
}

export async function routeMaps(page: Page) {
  await page.route(
    /^https:\/\/www\.(google\.com\/maps\/embed|openstreetmap\.org\/export\/embed)/,
    (route) => route.fulfill({ contentType: 'text/html', body: '' }),
  );
}

export async function addMap(page: Page) {
  await addBlockFromSlashMenu(page, 'maps');
  const input = page.locator('.block.maps .toolbar-inner .ui.input input');
  await input.fill(
    '<iframe src="https://www.google.com/maps/embed?pb=" width="600" height="450"></iframe>',
  );
  await input.press('Enter');
  await expect(page.locator('.block.maps iframe')).toHaveAttribute(
    'src',
    /google.com\/maps\/embed/,
  );
}
