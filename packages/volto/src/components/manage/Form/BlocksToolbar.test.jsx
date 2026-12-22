import config from '@plone/volto/registry';
import { BlocksToolbarComponent } from './BlocksToolbar';

const formData = (blocks) => ({
  blocks,
  blocks_layout: { items: Object.keys(blocks) },
});

const paste = (props) => {
  const onChangeBlocks = vi.fn();
  const toolbar = new BlocksToolbarComponent({
    selectedBlock: 'a',
    selectedBlocks: [],
    resetBlocksClipboard: vi.fn(),
    setBlocksClipboard: vi.fn(),
    onChangeBlocks,
    ...props,
  });
  toolbar.pasteBlocks({});
  return onChangeBlocks;
};

const pastedIds = (onChangeBlocks) =>
  onChangeBlocks.mock.calls[0][0].blocks_layout.items;

describe('BlocksToolbar pasteBlocks', () => {
  let blocksConfig;

  beforeEach(() => {
    blocksConfig = config.blocks.blocksConfig;
    config.blocks.blocksConfig = {
      text: { id: 'text', restricted: false },
      image: { id: 'image', restricted: false },
      once: {
        id: 'once',
        restricted: ({ properties, block }) =>
          properties.blocks_layout.items.some(
            (id) => properties.blocks[id]['@type'] === block.id,
          ),
      },
    };
  });

  afterEach(() => {
    config.blocks.blocksConfig = blocksConfig;
  });

  it('pastes the clipboard blocks after the selected block', () => {
    const onChangeBlocks = paste({
      formData: formData({ a: { '@type': 'text' } }),
      blocksClipboard: { cut: [['b', { '@type': 'text' }]] },
    });
    expect(pastedIds(onChangeBlocks)).toEqual(['a', 'b']);
  });

  it('does not paste after a block that has disableNewBlocks', () => {
    const onChangeBlocks = paste({
      formData: formData({ a: { '@type': 'text', disableNewBlocks: true } }),
      blocksClipboard: { cut: [['b', { '@type': 'text' }]] },
    });
    expect(onChangeBlocks).not.toHaveBeenCalled();
  });

  it('does not paste blocks that are not in allowedBlocks', () => {
    const onChangeBlocks = paste({
      formData: formData({ a: { '@type': 'text' } }),
      allowedBlocks: ['text'],
      blocksClipboard: {
        cut: [
          ['b', { '@type': 'image' }],
          ['c', { '@type': 'text' }],
        ],
      },
    });
    expect(pastedIds(onChangeBlocks)).toEqual(['a', 'c']);
  });

  it('does not paste restricted blocks', () => {
    const onChangeBlocks = paste({
      formData: formData({ a: { '@type': 'once' } }),
      blocksClipboard: { cut: [['b', { '@type': 'once' }]] },
    });
    expect(onChangeBlocks).not.toHaveBeenCalled();
  });

  it('pastes only one of two copied blocks restricted to one per page', () => {
    const onChangeBlocks = paste({
      formData: formData({ a: { '@type': 'text' } }),
      blocksClipboard: {
        copy: [
          ['b', { '@type': 'once' }],
          ['c', { '@type': 'once' }],
        ],
      },
    });
    const { blocks, blocks_layout } = onChangeBlocks.mock.calls[0][0];
    expect(
      blocks_layout.items.filter((id) => blocks[id]['@type'] === 'once'),
    ).toHaveLength(1);
  });

  it('does not paste copied blocks of an unknown type', () => {
    const onChangeBlocks = paste({
      formData: formData({ a: { '@type': 'text' } }),
      blocksClipboard: {
        copy: [
          ['b', { '@type': 'removed' }],
          ['c', { '@type': 'text' }],
        ],
      },
    });
    const { blocks, blocks_layout } = onChangeBlocks.mock.calls[0][0];
    expect(blocks_layout.items.map((id) => blocks[id]['@type'])).toEqual([
      'text',
      'text',
    ]);
  });

  it('does not paste more blocks than maxLength allows', () => {
    const onChangeBlocks = paste({
      formData: formData({ a: { '@type': 'text' } }),
      maxLength: 2,
      blocksClipboard: {
        cut: [
          ['b', { '@type': 'text' }],
          ['c', { '@type': 'text' }],
        ],
      },
    });
    expect(pastedIds(onChangeBlocks)).toEqual(['a', 'b']);
  });

  it('keeps cut blocks that were not pasted in the clipboard', () => {
    const setBlocksClipboard = vi.fn();
    const resetBlocksClipboard = vi.fn();
    paste({
      formData: formData({ a: { '@type': 'text' } }),
      maxLength: 2,
      setBlocksClipboard,
      resetBlocksClipboard,
      blocksClipboard: {
        cut: [
          ['b', { '@type': 'text' }],
          ['c', { '@type': 'text' }],
        ],
      },
    });
    expect(resetBlocksClipboard).not.toHaveBeenCalled();
    expect(setBlocksClipboard).toHaveBeenCalledWith({
      cut: [['c', { '@type': 'text' }]],
    });
  });

  it('clears the clipboard when all cut blocks were pasted', () => {
    const setBlocksClipboard = vi.fn();
    const resetBlocksClipboard = vi.fn();
    paste({
      formData: formData({ a: { '@type': 'text' } }),
      setBlocksClipboard,
      resetBlocksClipboard,
      blocksClipboard: { cut: [['b', { '@type': 'text' }]] },
    });
    expect(resetBlocksClipboard).toHaveBeenCalled();
    expect(setBlocksClipboard).not.toHaveBeenCalled();
  });
});
