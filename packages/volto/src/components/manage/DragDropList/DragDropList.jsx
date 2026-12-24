/**
 * A list that people reorder by drag and drop, with the mouse, the keyboard, or
 * touch.
 * @module components/manage/DragDropList/DragDropList
 */
import React, {
  useCallback,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import { useDrag } from 'react-aria/useDrag';
import { useDrop } from 'react-aria/useDrop';

// Don't use `text/plain`, because an editor inserts it in its content on drop.
const DRAG_TYPE = 'application/x-volto-drag-item';

const INTERACTIVE_ELEMENTS =
  'audio, button, input, option, select, textarea, video, [contenteditable]:not([contenteditable="false"])';

// The item that is being dragged. There is only one at a time in the page.
// Lists can be nested, and a list has to ignore the items of the others, so that
// their events reach the list that they belong to.
let activeDrag = null;
const subscribers = new Set();
const setActiveDrag = (value) => {
  activeDrag = value;
  subscribers.forEach((callback) => callback());
};
const subscribe = (callback) => {
  subscribers.add(callback);
  return () => subscribers.delete(callback);
};
const useActiveDrag = (listId) =>
  useSyncExternalStore(
    subscribe,
    () => (activeDrag?.listId === listId ? activeDrag : null),
    () => null,
  );

// A handle can contain the whole item. Its controls and editors keep working,
// and don't start a drag. The same goes for what the item renders in a portal,
// like the block chooser: React sends its events here too.
const isFromContent = (event) => {
  if (!event.currentTarget.contains(event.target)) return true;
  const element = event.target.closest(INTERACTIVE_ELEMENTS);
  return (
    !!element &&
    element !== event.currentTarget &&
    event.currentTarget.contains(element)
  );
};

const getItems = (list) =>
  [...list.children].filter((element) => element.dataset.dragItem);

/**
 * The position in the list for a point of the screen: 0 is before the first
 * item, and the number of items is after the last one.
 */
const getPosition = (items, x, y, isHorizontal) => {
  const position = items.findIndex((item) => {
    const rect = item.getBoundingClientRect();
    return isHorizontal
      ? y < rect.bottom && x < rect.left + rect.width / 2
      : y < rect.top + rect.height / 2;
  });
  return position === -1 ? items.length : position;
};

/**
 * The style of the line that shows where the item goes.
 */
const getIndicatorStyle = (list, items, position, isHorizontal) => {
  const listRect = list.getBoundingClientRect();
  const previous = items[position - 1]?.getBoundingClientRect();
  const next = items[position]?.getBoundingClientRect();
  const reference = next ?? previous;

  if (isHorizontal) {
    const isSameRow = previous && next && previous.bottom > next.top;
    const x = isSameRow
      ? (previous.right + next.left) / 2
      : (next?.left ?? previous.right);
    return {
      top: reference.top - listRect.top,
      left: x - listRect.left - 2,
      width: 4,
      height: reference.height,
    };
  }

  const y =
    previous && next
      ? (previous.bottom + next.top) / 2
      : (next?.top ?? previous.bottom);
  return {
    top: y - listRect.top - 2,
    left: reference.left - listRect.left,
    width: reference.width,
    height: 4,
  };
};

const DragDropItem = ({
  child,
  childId,
  index,
  listId,
  children,
  activeDrag,
  onMove,
}) => {
  const ref = useRef(null);
  const handleRef = useRef(null);
  const isKeyboardDrag = useRef(false);
  // Only the handle starts a drag. The whole item is the draggable element, so
  // that the browser shows it under the pointer. This is not a state, because a
  // render between the press and the click can replace the element that gets the
  // click, and then the click is lost.
  const isHandlePressed = useRef(false);
  const setIsHandlePressed = (value) => {
    isHandlePressed.current = value;
    if (value) {
      ref.current?.setAttribute('draggable', 'true');
    } else {
      ref.current?.removeAttribute('draggable');
    }
  };

  const { dragProps, dragButtonProps, isDragging } = useDrag({
    hasDragButton: true,
    getItems: () => [{ [DRAG_TYPE]: childId.toString() }],
    getAllowedDropOperations: () => ['move'],
    onDragStart: () => {
      setActiveDrag({
        listId,
        index,
        isKeyboard: isKeyboardDrag.current,
        focusHandle: () => handleRef.current?.focus(),
      });
    },
    onDragEnd: () => {
      isKeyboardDrag.current = false;
      setIsHandlePressed(false);
      setActiveDrag(null);
    },
  });

  // With the keyboard and with screen readers, people choose the item whose
  // place the dragged one takes. With a pointer, the list is the drop target.
  const isKeyboardTarget =
    !!activeDrag?.isKeyboard && activeDrag.index !== index;
  const { dropProps, isDropTarget } = useDrop({
    ref,
    isDisabled: !isKeyboardTarget,
    getDropOperation: (types) => (types.has(DRAG_TYPE) ? 'move' : 'cancel'),
    onDrop: () => {
      const { index: sourceIndex, focusHandle } = activeDrag;
      onMove(sourceIndex, index);
      requestAnimationFrame(focusHandle);
    },
  });

  const startKeyboardDrag = (event) => {
    event.preventDefault();
    event.stopPropagation();
    isKeyboardDrag.current = true;
    handleRef.current = event.currentTarget;
    dragButtonProps.onPress({
      type: 'press',
      pointerType: 'keyboard',
      target: event.currentTarget,
    });
  };
  const isStartKey = (event) =>
    event.target === event.currentTarget &&
    (event.key === 'Enter' || event.key === ' ');

  // Without the handle, a drag comes from the content, such as selected text
  const onlyFromHandle = (handler) => (event) => {
    if (isHandlePressed.current) handler(event);
  };

  return children({
    child,
    childId,
    index,
    draginfo: {
      isDragging,
      innerRef: ref,
      draggableProps: {
        ...dropProps,
        onDragStart: onlyFromHandle(dragProps.onDragStart),
        onDrag: onlyFromHandle(dragProps.onDrag),
        onDragEnd: onlyFromHandle(dragProps.onDragEnd),
        'data-drag-item': childId.toString(),
        ...(isKeyboardTarget && { tabIndex: -1 }),
        style: {
          ...(isDragging && { opacity: 0.5 }),
          ...(isDropTarget && { outline: '4px solid #007eb1' }),
        },
      },
      dragHandleProps: {
        role: 'button',
        tabIndex: 0,
        'aria-describedby': dragButtonProps['aria-describedby'],
        onPointerDown: (event) => {
          if (isFromContent(event)) return;
          setIsHandlePressed(true);
          window.addEventListener(
            'pointerup',
            () => setIsHandlePressed(false),
            { once: true },
          );
        },
        onKeyDown: (event) => {
          if (isStartKey(event)) event.preventDefault();
        },
        onKeyUp: (event) => {
          if (isStartKey(event)) startKeyboardDrag(event);
        },
        onClick: (event) => {
          // Screen readers send a click without a pointer. If the handle is the
          // whole item, a click in its content has another purpose.
          const isContentClick =
            event.currentTarget === ref.current &&
            event.target !== event.currentTarget;
          if (event.detail === 0 && !isContentClick && !isFromContent(event)) {
            startKeyboardDrag(event);
          }
        },
      },
    },
  });
};

/**
 * @function DragDropList
 * @param {Object} props Component properties. The ones that aren't listed go to
 * the element of the list.
 * @param {Array} props.childList Items, as `[id, item]`.
 * @param {Function} props.children Renders an item. It gets `child`, `childId`,
 * `index`, and `draginfo`, with `innerRef`, `draggableProps`,
 * `dragHandleProps`, and `isDragging`.
 * @param {Function} props.onMoveItem Gets `draggableId`, `source.index` and
 * `destination.index`, when an item changes its position.
 * @param {string} [props.direction] `vertical` or `horizontal`.
 * @param {string} [props.as] Element of the list.
 * @param {Object} [props.style] Style of the list.
 * @param {string} [props.forwardedAriaLabelledBy] Id of the label of the list.
 * @param {Object} [props.footer] Content after the items, in the same element.
 * @returns {string} Markup of the component.
 */
const DragDropList = ({
  childList,
  children,
  direction = 'vertical',
  onMoveItem,
  as: AsDomComponent = 'div',
  style,
  forwardedAriaLabelledBy,
  footer,
  ...rest
}) => {
  const listId = useId();
  const ref = useRef(null);
  const activeDrag = useActiveDrag(listId);
  const [indicatorStyle, setIndicatorStyle] = useState(null);
  const isHorizontal = direction === 'horizontal';

  const items = childList.filter(([id, child]) => id && child); // beware numbers!

  const onMove = useCallback(
    (sourceIndex, destinationIndex) => {
      if (sourceIndex === destinationIndex) return;
      onMoveItem({
        draggableId: items[sourceIndex][0].toString(),
        source: { index: sourceIndex },
        destination: { index: destinationIndex },
      });
    },
    [items, onMoveItem],
  );

  const getTarget = ({ x, y }) => {
    const rect = ref.current.getBoundingClientRect();
    const elements = getItems(ref.current);
    const position = getPosition(
      elements,
      x + rect.left,
      y + rect.top,
      isHorizontal,
    );
    return {
      elements,
      position,
      // Without the dragged item, the ones after it move one position
      index: position > activeDrag.index ? position - 1 : position,
    };
  };

  const { dropProps, isDropTarget } = useDrop({
    ref,
    isDisabled: !activeDrag || activeDrag.isKeyboard,
    getDropOperation: (types) => (types.has(DRAG_TYPE) ? 'move' : 'cancel'),
    onDropMove: (event) => {
      const { elements, position, index } = getTarget(event);
      setIndicatorStyle(
        index === activeDrag.index
          ? null
          : getIndicatorStyle(ref.current, elements, position, isHorizontal),
      );
    },
    onDropExit: () => setIndicatorStyle(null),
    onDrop: (event) => onMove(activeDrag.index, getTarget(event).index),
  });

  return (
    <AsDomComponent
      {...rest}
      {...dropProps}
      ref={ref}
      data-drag-list=""
      style={{ ...style, position: 'relative' }}
      aria-labelledby={forwardedAriaLabelledBy}
    >
      {items.map(([childId, child], index) => (
        <DragDropItem
          key={childId}
          child={child}
          childId={childId}
          index={index}
          listId={listId}
          activeDrag={activeDrag}
          onMove={onMove}
        >
          {children}
        </DragDropItem>
      ))}
      {footer}
      {isDropTarget && indicatorStyle && (
        <div
          className="drag-indicator"
          style={{
            position: 'absolute',
            zIndex: 1,
            borderRadius: '2px',
            background: '#007eb1',
            pointerEvents: 'none',
            ...indicatorStyle,
          }}
        />
      )}
    </AsDomComponent>
  );
};

export default DragDropList;
