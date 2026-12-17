import { toggleBlock } from '@plone/volto-slate/utils/blocks';
import { LI, H2, H3, BLOCKQUOTE } from '@plone/volto-slate/constants';

/**
 * Toggles a list on the blocks in the selection, the same way the list
 * buttons of the toolbar do: a paragraph becomes a list item, a list item of
 * the other list type switches type, a list item of the same type goes back
 * to a paragraph. Only the blocks in the selection change, so in an editor
 * with several paragraphs the other paragraphs are kept as they are.
 * @param {Editor} editor The editor to which to apply the change.
 * @param {string} format A list type.
 */
export const localToggleList = (editor, format) => {
  toggleBlock(editor, format);
};

/**
 * The autoformat rules created by this plugin for the Markdown language.
 *
 * @todo Use constants instead of the remaining hard-coded types (h2, h3 etc.).
 */
export const autoformatRules = [
  {
    type: H2,
    markup: '##',
  },
  {
    type: H3,
    markup: '###',
  },
  {
    type: LI,
    markup: ['*', '-', '+'],
    format: (editor) => {
      localToggleList(editor, 'ul');
    },
  },
  {
    type: LI,
    markup: ['1.', '1)'],
    format: (editor) => {
      localToggleList(editor, 'ol');
    },
  },
  {
    type: BLOCKQUOTE,
    markup: ['>'],
    // preFormat,
  },
  {
    type: 'strong',
    between: ['**', '**'],
    mode: 'inline',
    insertTrigger: true,
  },
  {
    type: 'strong',
    between: ['__', '__'],
    mode: 'inline',
    insertTrigger: true,
  },
  {
    type: 'em',
    between: ['*', '*'],
    mode: 'inline',
    insertTrigger: true,
  },
  {
    type: 'em',
    between: ['_', '_'],
    mode: 'inline',
    insertTrigger: true,
  },
  {
    type: 'del',
    between: ['~~', '~~'],
    mode: 'inline',
    insertTrigger: true,
  },
];
