import { describe, it, expect, beforeEach } from 'vitest';
import { createEditor, Transforms } from 'slate';
import config from '@plone/volto/registry';
import { withAutoformat } from './extensions';
import { autoformatRules } from './constants';

const p = (text) => ({ type: 'p', children: [{ text }] });
const li = (text) => ({ type: 'li', children: [{ text }] });

const makeEditor = (children) => {
  const editor = withAutoformat({ rules: autoformatRules })(createEditor());
  editor.children = children;
  return editor;
};

// Puts the caret at the start of the top-level block at `index`, then types
// `markup` followed by the space that triggers the autoformat.
const typeMarkupAtStartOf = (editor, index, markup) => {
  Transforms.select(editor, { path: [index, 0], offset: 0 });
  editor.insertText(markup);
  editor.insertText(' ');
};

describe('Markdown list shortcuts', () => {
  beforeEach(() => {
    config.settings = {
      ...config.settings,
      slate: {
        ...(config.settings?.slate || {}),
        listTypes: ['ul', 'ol'],
        listItemType: 'li',
        defaultBlockType: 'p',
      },
    };
  });

  it('turns a single paragraph into a bulleted list', () => {
    const editor = makeEditor([p('A')]);
    typeMarkupAtStartOf(editor, 0, '-');
    expect(editor.children).toEqual([{ type: 'ul', children: [li('A')] }]);
  });

  it('only turns the current paragraph into a list item', () => {
    const editor = makeEditor([p('A'), p('B'), p('C')]);
    typeMarkupAtStartOf(editor, 0, '-');
    expect(editor.children).toEqual([
      { type: 'ul', children: [li('A')] },
      p('B'),
      p('C'),
    ]);
  });

  it('works on a paragraph in the middle of the editor', () => {
    const editor = makeEditor([p('A'), p('B'), p('C')]);
    typeMarkupAtStartOf(editor, 1, '1.');
    expect(editor.children).toEqual([
      p('A'),
      { type: 'ol', children: [li('B')] },
      p('C'),
    ]);
  });

  it('accepts every bulleted list markup', () => {
    ['*', '-', '+'].forEach((markup) => {
      const editor = makeEditor([p('A'), p('B')]);
      typeMarkupAtStartOf(editor, 1, markup);
      expect(editor.children).toEqual([
        p('A'),
        { type: 'ul', children: [li('B')] },
      ]);
    });
  });

  it('switches the list type of the current list item', () => {
    const editor = makeEditor([
      { type: 'ul', children: [li('A'), li('B')] },
      p('C'),
    ]);
    Transforms.select(editor, { path: [0, 1, 0], offset: 0 });
    editor.insertText('1.');
    editor.insertText(' ');
    expect(editor.children).toEqual([
      { type: 'ul', children: [li('A')] },
      { type: 'ol', children: [li('B')] },
      p('C'),
    ]);
  });

  it('turns a list item of the same type back into a paragraph', () => {
    const editor = makeEditor([
      { type: 'ul', children: [li('A'), li('B')] },
      p('C'),
    ]);
    Transforms.select(editor, { path: [0, 0, 0], offset: 0 });
    editor.insertText('-');
    editor.insertText(' ');
    expect(editor.children).toEqual([
      p('A'),
      { type: 'ul', children: [li('B')] },
      p('C'),
    ]);
  });

  it('does not change the text when the markup is not at the block start', () => {
    const editor = makeEditor([p('A'), p('B')]);
    Transforms.select(editor, { path: [0, 0], offset: 1 });
    editor.insertText('-');
    editor.insertText(' ');
    expect(editor.children).toEqual([p('A- '), p('B')]);
  });
});
