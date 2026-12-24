import React from 'react';
import { act, render, screen } from '@testing-library/react';
import RouteAnnouncer from './RouteAnnouncer';

const changeTitle = async (title) => {
  await act(async () => {
    document.title = title;
    // Let the mutation observer run
    await Promise.resolve();
  });
};

describe('RouteAnnouncer', () => {
  beforeEach(() => {
    document.title = 'First page';
    render(
      <>
        <RouteAnnouncer />
        <header>
          <a href="/second">Second page</a>
          <input aria-label="Search" />
        </header>
        <main>
          <input aria-label="Title" />
          <div
            role="textbox"
            aria-label="Content title"
            contentEditable
            suppressContentEditableWarning
            tabIndex={0}
          />
        </main>
      </>,
    );
  });

  it('announces the title of the new page', async () => {
    await changeTitle('Second page title');
    expect(screen.getByRole('alert')).toHaveTextContent('Second page title');
  });

  it.each([
    ['link', 'Second page'],
    ['textbox', 'Search'],
  ])('removes the focus from the %s "%s" outside main', async (role, name) => {
    const element = screen.getByRole(role, { name });
    element.focus();
    expect(element).toHaveFocus();
    await changeTitle('Second page title');
    expect(element).not.toHaveFocus();
  });

  it.each(['Title', 'Content title'])(
    'keeps the focus in the form field "%s"',
    async (name) => {
      const element = screen.getByRole('textbox', { name });
      element.focus();
      expect(element).toHaveFocus();
      await changeTitle('Edit Second page');
      expect(element).toHaveFocus();
    },
  );
});
