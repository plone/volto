import React from 'react';
import { createStore } from 'redux';
import { Provider } from 'react-redux';
import { Router } from 'react-router-dom';
import { createMemoryHistory } from 'history';
import { act, render } from '@testing-library/react';
import ScrollToTop from './ScrollToTop';

// The load protector's location: what the page shows once its content has
// loaded.
const reducer = (state, action) =>
  action.type === 'LOADED'
    ? { loadProtector: { location: action.location } }
    : state;

let pageHeight;
let resizeObserverCallbacks;

function setScrollY(value) {
  Object.defineProperty(window, 'scrollY', {
    value,
    writable: true,
    configurable: true,
  });
}

function setup(initialEntries = ['/']) {
  const history = createMemoryHistory({ initialEntries });
  const store = createStore(reducer, {
    loadProtector: { location: history.location },
  });
  render(
    <Provider store={store}>
      <Router history={history}>
        <ScrollToTop>
          <div />
        </ScrollToTop>
      </Router>
    </Provider>,
  );
  // Navigates, then lets the page "load".
  const navigate = (move) => {
    act(() => move(history));
    act(() => {
      store.dispatch({ type: 'LOADED', location: history.location });
    });
  };
  return { history, navigate };
}

describe('ScrollToTop', () => {
  beforeEach(() => {
    // The global test setup stubs sessionStorage with no-ops.
    const storage = new Map();
    vi.stubGlobal('sessionStorage', {
      getItem: (key) => (storage.has(key) ? storage.get(key) : null),
      setItem: (key, value) => storage.set(key, String(value)),
      removeItem: (key) => storage.delete(key),
      clear: () => storage.clear(),
    });
    window.scrollTo = vi.fn((x, y) => setScrollY(y));
    setScrollY(0);
    pageHeight = 5000;
    Object.defineProperty(document.documentElement, 'scrollHeight', {
      get: () => pageHeight,
      configurable: true,
    });
    resizeObserverCallbacks = [];
    window.ResizeObserver = class {
      constructor(callback) {
        this.callback = callback;
        resizeObserverCallbacks.push(callback);
      }
      observe() {}
      disconnect() {
        resizeObserverCallbacks = resizeObserverCallbacks.filter(
          (callback) => callback !== this.callback,
        );
      }
    };
  });

  afterEach(() => {
    delete window.ResizeObserver;
  });

  it('scrolls to the top on a new navigation', () => {
    const { navigate } = setup();
    setScrollY(1200);
    navigate((history) => history.push('/page'));
    expect(window.scrollTo).toHaveBeenLastCalledWith(0, 0);
  });

  it('does not scroll on a new navigation to an anchor', () => {
    const { navigate } = setup();
    setScrollY(1200);
    navigate((history) => history.push('/page#section'));
    expect(window.scrollTo).not.toHaveBeenCalled();
  });

  it('restores the position on Back and Forward', () => {
    const { navigate } = setup();
    setScrollY(1200);
    navigate((history) => history.push('/page'));
    setScrollY(300);

    navigate((history) => history.goBack());
    expect(window.scrollTo).toHaveBeenLastCalledWith(0, 1200);

    navigate((history) => history.goForward());
    expect(window.scrollTo).toHaveBeenLastCalledWith(0, 300);
  });

  it('waits for the page to grow to the saved position', () => {
    const { navigate } = setup();
    setScrollY(3000);
    navigate((history) => history.push('/page'));

    // The page renders before its listing has loaded.
    pageHeight = 1000;
    navigate((history) => history.goBack());
    const maxScroll = pageHeight - window.innerHeight;
    expect(window.scrollTo).toHaveBeenLastCalledWith(0, maxScroll);

    // The listing loads.
    pageHeight = 6000;
    act(() => resizeObserverCallbacks.forEach((callback) => callback()));
    expect(window.scrollTo).toHaveBeenLastCalledWith(0, 3000);
  });

  it('waits for the page to grow when only the DOM tells', async () => {
    // As in themes where `body` keeps the height of the window.
    delete window.ResizeObserver;
    const { navigate } = setup();
    setScrollY(3000);
    navigate((history) => history.push('/page'));

    pageHeight = 1000;
    navigate((history) => history.goBack());
    expect(window.scrollTo).toHaveBeenLastCalledWith(
      0,
      pageHeight - window.innerHeight,
    );

    pageHeight = 6000;
    await act(async () => {
      document.body.appendChild(document.createElement('div'));
    });
    expect(window.scrollTo).toHaveBeenLastCalledWith(0, 3000);
  });

  it('keeps the position while the page settles', () => {
    const { navigate } = setup();
    setScrollY(3000);
    navigate((history) => history.push('/page'));

    navigate((history) => history.goBack());
    expect(window.scrollTo).toHaveBeenLastCalledWith(0, 3000);

    // The listing empties while it fetches its results again, then fills.
    pageHeight = 1000;
    act(() => resizeObserverCallbacks.forEach((callback) => callback()));
    pageHeight = 6000;
    act(() => resizeObserverCallbacks.forEach((callback) => callback()));
    expect(window.scrollTo).toHaveBeenLastCalledWith(0, 3000);
  });

  it('stops restoring when the user scrolls', () => {
    const { navigate } = setup();
    setScrollY(3000);
    navigate((history) => history.push('/page'));

    pageHeight = 1000;
    navigate((history) => history.goBack());
    window.scrollTo.mockClear();

    window.dispatchEvent(new Event('wheel'));
    pageHeight = 6000;
    act(() => resizeObserverCallbacks.forEach((callback) => callback()));
    expect(window.scrollTo).not.toHaveBeenCalled();
  });
});
