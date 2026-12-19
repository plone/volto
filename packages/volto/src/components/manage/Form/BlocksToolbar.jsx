import React from 'react';
import { compose } from 'redux';
import { connect } from 'react-redux';
import { injectIntl } from 'react-intl';
import { messages } from '@plone/volto/helpers/MessageLabels/MessageLabels';
import {
  getBlocksFieldname,
  getBlocksLayoutFieldname,
  isBlockRestricted,
} from '@plone/volto/helpers/Blocks/Blocks';
import Icon from '@plone/volto/components/theme/Icon/Icon';
import { Plug } from '@plone/volto/components/manage/Pluggable';
import { v4 as uuid } from 'uuid';
import isEmpty from 'lodash/isEmpty';
import isEqual from 'lodash/isEqual';
import omit from 'lodash/omit';
import without from 'lodash/without';

import {
  setBlocksClipboard,
  resetBlocksClipboard,
} from '@plone/volto/actions/blocksClipboard/blocksClipboard';
import config from '@plone/volto/registry';

import copySVG from '@plone/volto/icons/copy.svg';
import cutSVG from '@plone/volto/icons/cut.svg';
import pasteSVG from '@plone/volto/icons/paste.svg';
import trashSVG from '@plone/volto/icons/delete.svg';
import {
  cloneBlocks,
  loadBlocksClipboardFromStorage,
} from '@plone/volto/helpers/Blocks/cloneBlocks';

export class BlocksToolbarComponent extends React.Component {
  constructor(props) {
    super(props);

    this.copyBlocksToClipboard = this.copyBlocksToClipboard.bind(this);
    this.cutBlocksToClipboard = this.cutBlocksToClipboard.bind(this);
    this.deleteBlocks = this.deleteBlocks.bind(this);
    this.loadFromStorage = this.loadFromStorage.bind(this);
    this.pasteBlocks = this.pasteBlocks.bind(this);
    this.canPasteAfterSelectedBlock =
      this.canPasteAfterSelectedBlock.bind(this);
    this.canPasteBlock = this.canPasteBlock.bind(this);
    this.setBlocksClipboard = this.setBlocksClipboard.bind(this);
  }

  loadFromStorage(event) {
    if (event?.key && !event.key.includes('blocksClipboard')) {
      return;
    }

    const clipboard = loadBlocksClipboardFromStorage();
    const currentClipboard = this.props.blocksClipboard || {};
    const currentClipboardHasBlocks =
      currentClipboard?.cut || currentClipboard?.copy;

    if (!event && !clipboard && currentClipboardHasBlocks) {
      return;
    }

    if (!isEqual(clipboard || {}, currentClipboard)) {
      this.props.setBlocksClipboard(clipboard || {});
    }
  }

  componentDidMount() {
    this.loadFromStorage();
    window.addEventListener('storage', this.loadFromStorage, true);
  }

  componentWillUnmount() {
    window.removeEventListener('storage', this.loadFromStorage, true);
  }

  deleteBlocks() {
    const blockIds = this.props.selectedBlocks;

    const { formData } = this.props;
    const blocksFieldname = getBlocksFieldname(formData);
    const blocksLayoutFieldname = getBlocksLayoutFieldname(formData);

    // Might need ReactDOM.unstable_batchedUpdates()
    this.props.onSelectBlock(null);
    const newBlockData = {
      [blocksFieldname]: omit(formData[blocksFieldname], blockIds),
      [blocksLayoutFieldname]: {
        ...formData[blocksLayoutFieldname],
        items: without(formData[blocksLayoutFieldname].items, ...blockIds),
      },
    };
    this.props.onChangeBlocks(newBlockData);
  }

  copyBlocksToClipboard() {
    this.setBlocksClipboard('copy');
  }

  cutBlocksToClipboard() {
    this.setBlocksClipboard('cut');
    this.deleteBlocks();
  }

  setBlocksClipboard(actionType) {
    const { formData } = this.props;
    const blocksFieldname = getBlocksFieldname(formData);
    const blocks = formData[blocksFieldname];
    const blocksData = this.props.selectedBlocks
      .map((blockId) => [blockId, blocks[blockId]])
      .filter(([blockId]) => !!blockId); // Removes null blocks
    this.props.setBlocksClipboard({ [actionType]: blocksData });
    this.props.onSetSelectedBlocks([]);
  }

  canPasteAfterSelectedBlock() {
    const { formData, selectedBlock } = this.props;
    const blocksFieldname = getBlocksFieldname(formData);
    return !formData?.[blocksFieldname]?.[selectedBlock]?.disableNewBlocks;
  }

  // Same rules as the BlockChooser, so paste cannot add a block
  // that the editor could not add by hand. `properties` is the form
  // data with the blocks pasted so far, so a block allowed once per
  // page is not pasted twice
  canPasteBlock(blockData, properties) {
    const { allowedBlocks, showRestricted, navRoot, contentType, user } =
      this.props;
    const blockType = blockData['@type'];
    const blockConfig = config.blocks.blocksConfig[blockType];
    if (!blockConfig) {
      return false;
    }
    if (!isEmpty(allowedBlocks)) {
      return allowedBlocks.includes(blockType);
    }
    if (showRestricted) {
      return true;
    }
    return !isBlockRestricted(blockConfig, {
      properties,
      navRoot,
      contentType,
      user,
    });
  }

  pasteBlocks(e) {
    const {
      formData,
      blocksClipboard = {},
      selectedBlock,
      maxLength,
    } = this.props;
    if (!this.canPasteAfterSelectedBlock()) {
      return;
    }
    const mode = Object.keys(blocksClipboard).includes('cut') ? 'cut' : 'copy';
    const blocksData = blocksClipboard[mode] || [];
    const blocksFieldname = getBlocksFieldname(formData);
    const blocksLayoutFieldname = getBlocksLayoutFieldname(formData);
    const freeSlots = maxLength
      ? Math.max(maxLength - formData[blocksLayoutFieldname].items.length, 0)
      : blocksData.length;
    const cloneWithIds = [];
    let properties = formData;
    for (const [blockId, blockData] of blocksData) {
      if (cloneWithIds.length >= freeSlots) {
        break;
      }
      if (!blockId || !blockData?.['@type']) {
        continue; // Removes null blocks
      }
      if (!this.canPasteBlock(blockData, properties)) {
        continue;
      }
      const blockConfig = config.blocks.blocksConfig[blockData['@type']];
      const info =
        mode === 'copy'
          ? blockConfig.cloneData
            ? blockConfig.cloneData(blockData)
            : [uuid(), cloneBlocks(blockData)]
          : [blockId, blockData]; // if cut/pasting blocks, we don't clone
      if (!info) {
        continue; // some blocks may refuse to be copied
      }
      cloneWithIds.push(info);
      const [id, data] = info;
      properties = {
        ...properties,
        [blocksFieldname]: { ...properties[blocksFieldname], [id]: data },
        [blocksLayoutFieldname]: {
          ...properties[blocksLayoutFieldname],
          items: [...properties[blocksLayoutFieldname].items, id],
        },
      };
    }
    if (cloneWithIds.length === 0) {
      // Keep the clipboard, so cut blocks are not lost
      return;
    }
    const selectedIndex =
      formData[blocksLayoutFieldname].items.indexOf(selectedBlock) + 1;

    const newBlockData = {
      [blocksFieldname]: {
        ...formData[blocksFieldname],
        ...Object.assign(
          {},
          ...cloneWithIds.map(([id, data]) => ({ [id]: data })),
        ),
      },
      [blocksLayoutFieldname]: {
        ...formData[blocksLayoutFieldname],
        items: [
          ...formData[blocksLayoutFieldname].items.slice(0, selectedIndex),
          ...cloneWithIds.map(([id]) => id),
          ...formData[blocksLayoutFieldname].items.slice(selectedIndex),
        ],
      },
    };

    if (!(e.ctrlKey || e.metaKey)) {
      // Cut blocks are already gone from the form, so keep the ones
      // that could not be pasted here in the clipboard
      const pastedIds = cloneWithIds.map(([id]) => id);
      const notPasted =
        mode === 'cut'
          ? blocksData.filter(
              ([blockId, blockData]) =>
                blockId &&
                !!blockData?.['@type'] &&
                !pastedIds.includes(blockId),
            )
          : [];
      if (notPasted.length > 0) {
        this.props.setBlocksClipboard({ cut: notPasted });
      } else {
        this.props.resetBlocksClipboard();
      }
    }
    this.props.onChangeBlocks(newBlockData);
  }

  render() {
    const {
      blocksClipboard = {},
      selectedBlock,
      selectedBlocks,
      intl,
    } = this.props;
    const showPasteButton =
      selectedBlock &&
      this.canPasteAfterSelectedBlock() &&
      (blocksClipboard?.cut || blocksClipboard?.copy);
    return (
      <>
        {selectedBlocks?.length > 0 ? (
          <>
            <Plug pluggable="main.toolbar.bottom" id="blocks-delete-btn">
              <button
                aria-label={intl.formatMessage(messages.deleteBlocks)}
                onClick={this.deleteBlocks}
                tabIndex={0}
                className="deleteBlocks"
                id="toolbar-delete-blocks"
              >
                <Icon name={trashSVG} size="30px" />
              </button>
            </Plug>
            <Plug pluggable="main.toolbar.bottom" id="blocks-cut-btn">
              <button
                aria-label={intl.formatMessage(messages.cutBlocks)}
                onClick={this.cutBlocksToClipboard}
                tabIndex={0}
                className="cutBlocks"
                id="toolbar-cut-blocks"
              >
                <Icon name={cutSVG} size="30px" />
              </button>
            </Plug>
            <Plug pluggable="main.toolbar.bottom" id="blocks-copy-btn">
              <button
                aria-label={intl.formatMessage(messages.copyBlocks)}
                onClick={this.copyBlocksToClipboard}
                tabIndex={0}
                className="copyBlocks"
                id="toolbar-copy-blocks"
              >
                <Icon name={copySVG} size="30px" />
              </button>
            </Plug>
          </>
        ) : (
          ''
        )}
        {showPasteButton && (
          <Plug
            pluggable="main.toolbar.bottom"
            id="block-paste-btn"
            dependencies={[selectedBlock]}
          >
            <button
              aria-label={intl.formatMessage(messages.pasteBlocks)}
              onClick={this.pasteBlocks}
              tabIndex={0}
              className="pasteBlocks"
              id="toolbar-paste-blocks"
            >
              <span className="blockCount">
                {(blocksClipboard.cut || blocksClipboard.copy).length}
              </span>
              <Icon name={pasteSVG} size="30px" />
            </button>
          </Plug>
        )}
      </>
    );
  }
}

export default compose(
  injectIntl,
  connect(
    (state) => {
      return {
        blocksClipboard: state?.blocksClipboard || {},
        user: state?.users?.user,
      };
    },
    { setBlocksClipboard, resetBlocksClipboard },
  ),
)(BlocksToolbarComponent);
