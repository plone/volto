import type { Page } from '@playwright/test';
import { expect } from '../../test';

export const SENTENCE = 'Colorless green ideas sleep furiously.';

/** The editor of the last text block. */
export function slateEditor(page: Page) {
  return page
    .locator('.content-area .slate-editor [contenteditable=true]')
    .last();
}

export async function typeInSlate(page: Page, text: string) {
  const editor = slateEditor(page);
  await editor.click();
  await editor.pressSequentially(text);
  await expect(editor).toContainText(text.trim());
  return editor;
}
