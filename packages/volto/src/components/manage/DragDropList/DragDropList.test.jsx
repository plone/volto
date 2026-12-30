import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { act, fireEvent, render, screen } from '@testing-library/react';
import DragDropList from './DragDropList';

const ITEM_HEIGHT = 20;

const List = ({ name, initialItems, onMoveItem, renderItem, ...props }) => {
  const [items, setItems] = useState(initialItems);
  return (
    <DragDropList
      {...props}
      data-testid={name}
      childList={items.map((item) => [item, item])}
      onMoveItem={(result) => {
        onMoveItem?.(result);
        const newItems = [...items];
        newItems.splice(
          result.destination.index,
          0,
          ...newItems.splice(result.source.index, 1),
        );
        setItems(newItems);
      }}
    >
      {({ child, draginfo }) => (
        <div ref={draginfo.innerRef} {...draginfo.draggableProps}>
          <div {...draginfo.dragHandleProps} aria-label={`Drag ${child}`} />
          {renderItem?.(child) ?? <input aria-label={`Input ${child}`} />}
        </div>
      )}
    </DragDropList>
  );
};

const getOrder = (name) =>
  [...screen.getByTestId(name).children]
    .map((element) => element.dataset.dragItem)
    .filter(Boolean);

const createDataTransfer = () => {
  const data = {};
  return {
    data,
    effectAllowed: 'all',
    dropEffect: 'none',
    get types() {
      return Object.keys(data);
    },
    get items() {
      return {
        length: Object.keys(data).length,
        ...Object.keys(data).map((type) => ({ kind: 'string', type })),
        add: (value, type) => {
          data[type] = value;
        },
        *[Symbol.iterator]() {
          for (const type of Object.keys(data)) yield { kind: 'string', type };
        },
      };
    },
    files: [],
    clearData: () => {},
    setData: (type, value) => {
      data[type] = value;
    },
    getData: (type) => data[type],
  };
};

// jsdom has no `DragEvent`, so the position has to be set in the event
const fireDrag = (element, type, dataTransfer, clientY = 0) => {
  const event = new Event(type, { bubbles: true, cancelable: true });
  Object.assign(event, { dataTransfer, clientX: 0, clientY });
  fireEvent(element, event);
};

const dragWithMouse = (handle, target, clientY) => {
  const item = handle.closest('[data-drag-item]');
  const dataTransfer = createDataTransfer();
  fireEvent.pointerDown(handle);
  fireDrag(item, 'dragstart', dataTransfer);
  fireDrag(target, 'dragenter', dataTransfer, clientY);
  fireDrag(target, 'dragover', dataTransfer, clientY + 1);
  fireDrag(target, 'drop', dataTransfer, clientY + 1);
  fireDrag(item, 'dragend', dataTransfer, clientY + 1);
};

const pressKey = (key) => {
  fireEvent.keyDown(document.activeElement, { key });
  fireEvent.keyUp(document.activeElement, { key });
};

const nextFrame = () =>
  act(() => new Promise((resolve) => setTimeout(resolve, 50)));

describe('DragDropList', () => {
  beforeEach(() => {
    // Every item has the same height, one below the other
    vi.spyOn(
      window.HTMLElement.prototype,
      'getBoundingClientRect',
    ).mockImplementation(function () {
      const index = this.dataset.dragItem
        ? [...this.parentElement.children].indexOf(this)
        : 0;
      const top = index * ITEM_HEIGHT;
      return {
        x: 0,
        y: top,
        top,
        left: 0,
        right: 100,
        bottom: top + ITEM_HEIGHT,
        width: 100,
        height: ITEM_HEIGHT,
      };
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('moves an item down and up with the mouse', async () => {
    const onMoveItem = vi.fn();
    render(
      <List
        name="list"
        initialItems={['a', 'b', 'c']}
        onMoveItem={onMoveItem}
      />,
    );

    dragWithMouse(
      screen.getByLabelText('Drag a'),
      screen.getByTestId('list'),
      2.6 * ITEM_HEIGHT,
    );
    await nextFrame();
    expect(onMoveItem).toHaveBeenLastCalledWith({
      draggableId: 'a',
      source: { index: 0 },
      destination: { index: 2 },
    });
    expect(getOrder('list')).toEqual(['b', 'c', 'a']);

    dragWithMouse(
      screen.getByLabelText('Drag a'),
      screen.getByTestId('list'),
      1.2 * ITEM_HEIGHT,
    );
    await nextFrame();
    expect(getOrder('list')).toEqual(['b', 'a', 'c']);
  });

  it("doesn't call onMoveItem when the position doesn't change", async () => {
    const onMoveItem = vi.fn();
    render(
      <List
        name="list"
        initialItems={['a', 'b', 'c']}
        onMoveItem={onMoveItem}
      />,
    );

    dragWithMouse(
      screen.getByLabelText('Drag a'),
      screen.getByTestId('list'),
      1.2 * ITEM_HEIGHT,
    );
    await nextFrame();
    expect(onMoveItem).not.toHaveBeenCalled();
  });

  it('only makes the item draggable from its handle', () => {
    render(<List name="list" initialItems={['a', 'b']} />);
    const item = screen.getByTestId('list').firstChild;

    fireEvent.pointerDown(screen.getByLabelText('Input a'));
    expect(item).not.toHaveAttribute('draggable');

    fireEvent.pointerDown(screen.getByLabelText('Drag a'));
    expect(item).toHaveAttribute('draggable', 'true');

    fireEvent.pointerUp(window);
    expect(item).not.toHaveAttribute('draggable');
  });

  it("doesn't render the item again, or make it draggable, when a portal in the handle is pressed", () => {
    const renderItem = vi.fn();
    render(
      <DragDropList childList={[['a', 'a']]} onMoveItem={() => {}}>
        {({ draginfo }) => {
          renderItem();
          return (
            <div
              ref={draginfo.innerRef}
              {...draginfo.draggableProps}
              {...draginfo.dragHandleProps}
              data-testid="item"
            >
              <span>Content</span>
              {createPortal(<span>Chooser</span>, document.body)}
            </div>
          );
        }}
      </DragDropList>,
    );
    // React Aria renders once when the first press tells it the kind of pointer
    fireEvent.pointerDown(document.body);
    renderItem.mockClear();

    fireEvent.pointerDown(screen.getByText('Chooser'));
    expect(screen.getByTestId('item')).not.toHaveAttribute('draggable');

    fireEvent.pointerDown(screen.getByText('Content'));
    expect(screen.getByTestId('item')).toHaveAttribute('draggable', 'true');
    expect(renderItem).not.toHaveBeenCalled();
  });

  it('moves an item of the outer list over a nested list', async () => {
    render(
      <List
        name="outer"
        initialItems={['a', 'b']}
        renderItem={(item) => (
          <List
            name={`inner-${item}`}
            initialItems={[`${item}1`, `${item}2`]}
          />
        )}
      />,
    );

    dragWithMouse(
      screen.getByLabelText('Drag a'),
      screen.getByTestId('inner-b').firstChild,
      1.6 * ITEM_HEIGHT,
    );
    await nextFrame();
    expect(getOrder('outer')).toEqual(['b', 'a']);
    expect(getOrder('inner-b')).toEqual(['b1', 'b2']);
  });

  it('moves an item with the keyboard', async () => {
    render(<List name="list" initialItems={['a', 'b', 'c']} />);

    act(() => screen.getByLabelText('Drag a').focus());
    pressKey('Enter');
    await nextFrame();
    pressKey('Tab');
    pressKey('Enter');
    await nextFrame();

    expect(getOrder('list')).toEqual(['b', 'c', 'a']);
    expect(screen.getByLabelText('Drag a')).toHaveFocus();
  });

  it('cancels with the keyboard', async () => {
    const onMoveItem = vi.fn();
    render(
      <List name="list" initialItems={['a', 'b']} onMoveItem={onMoveItem} />,
    );

    act(() => screen.getByLabelText('Drag a').focus());
    pressKey('Enter');
    await nextFrame();
    pressKey('Escape');
    await nextFrame();

    expect(onMoveItem).not.toHaveBeenCalled();
    expect(getOrder('list')).toEqual(['a', 'b']);
  });
});
