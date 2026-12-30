import type { Locator } from '@playwright/test';
import { expect } from './test';

/** Replaces the text of the title block in `editor`. */
export async function fillTitle(editor: Locator, title: string) {
  const input = editor.locator('.block.title [contenteditable="true"]');
  await input.click();
  await input.fill(title);
  await expect(input).toHaveText(title);
}
