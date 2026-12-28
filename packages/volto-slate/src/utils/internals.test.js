import { describe, it, expect } from 'vitest';
import { createEditor } from 'slate';
import { rangeIsInSplittableNode } from './internals';

// `Editor.parent` delegates to the editor instance methods, so a real Slate
// editor is needed. No Volto config registry is required for this helper.
const makeEditor = (children, selection) => {
  const editor = createEditor();
  editor.children = children;
  editor.selection = selection ?? null;
  return editor;
};

const at = (path, offset) => ({ path, offset });
const collapsed = (path, offset) => ({
  anchor: at(path, offset),
  focus: at(path, offset),
});

describe('rangeIsInSplittableNode', () => {
  it('returns false when the range is null, instead of throwing', () => {
    const editor = makeEditor(
      [{ type: 'p', children: [{ text: 'Hello' }] }],
      null,
    );
    expect(() =>
      rangeIsInSplittableNode(editor, editor.selection),
    ).not.toThrow();
    expect(rangeIsInSplittableNode(editor, editor.selection)).toBe(false);
  });

  it('returns false when the range is undefined', () => {
    const editor = makeEditor([{ type: 'p', children: [{ text: 'Hello' }] }]);
    expect(rangeIsInSplittableNode(editor, undefined)).toBe(false);
  });

  it('returns true for a caret at root level', () => {
    const range = collapsed([0, 0], 3);
    const editor = makeEditor(
      [{ type: 'p', children: [{ text: 'Hello' }] }],
      range,
    );
    expect(rangeIsInSplittableNode(editor, range)).toBe(true);
  });

  it('returns false for a caret in a nested, non-inline node', () => {
    const range = collapsed([0, 0, 0], 1);
    const editor = makeEditor(
      [
        {
          type: 'ul',
          children: [
            { type: 'li', children: [{ text: 'first item' }] },
            { type: 'li', children: [{ text: 'second item' }] },
          ],
        },
      ],
      range,
    );
    expect(rangeIsInSplittableNode(editor, range)).toBe(false);
  });
});
