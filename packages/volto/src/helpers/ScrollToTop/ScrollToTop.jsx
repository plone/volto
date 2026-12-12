/**
 * Scroll position handling on navigation.
 *
 * A new navigation (PUSH or REPLACE) scrolls to the top of the new page, once
 * its content has loaded. Back and Forward (POP) restore the position the page
 * had instead, saved per history entry in sessionStorage. Content that loads
 * after the page, such as listings, can leave the page too short for that
 * position at first: then it scrolls again each time the page grows.
 * @module helpers/ScrollToTop/ScrollToTop
 */
import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { withRouter } from 'react-router-dom';
import { compose } from 'redux';
import config from '@plone/volto/registry';

const STORAGE_KEY = 'volto-scroll-positions';
// Keep the positions of this many history entries.
const MAX_ENTRIES = 50;
// How long to wait for the page to become tall enough for the saved position.
const RESTORE_TIMEOUT = 3000;
// How long to keep the position once reached, while the page settles.
const RESTORE_SETTLE = 1000;
// Input that means the user scrolls by themselves: restoring then stops.
const USER_SCROLL_EVENTS = ['wheel', 'touchstart', 'keydown', 'mousedown'];

// The entry a document is loaded with has no key in history v4: its URL
// stands in for it.
const keyOf = (location) =>
  location?.key || `${location?.pathname}${location?.search ?? ''}`;

// Whether the document was loaded by a reload or by Back/Forward, the only
// document loads that should get their position back.
function isRestoringLoad() {
  try {
    const [navigation] = window.performance.getEntriesByType('navigation');
    return ['reload', 'back_forward'].includes(navigation?.type);
  } catch {
    return false;
  }
}

function readPositions() {
  try {
    return JSON.parse(window.sessionStorage.getItem(STORAGE_KEY)) || {};
  } catch {
    return {};
  }
}

function writePositions(positions) {
  try {
    const keys = Object.keys(positions);
    const trimmed =
      keys.length > MAX_ENTRIES
        ? Object.fromEntries(
            keys.slice(-MAX_ENTRIES).map((key) => [key, positions[key]]),
          )
        : positions;
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(trimmed));
  } catch {
    // sessionStorage can be full or blocked: then only Back loses its position.
  }
}

function savePosition(key) {
  const positions = readPositions();
  delete positions[key];
  positions[key] = window.scrollY;
  writePositions(positions);
}

/**
 * @class ScrollToTop
 * @extends {Component}
 */
class ScrollToTop extends React.Component {
  static propTypes = {
    location: PropTypes.shape({
      pathname: PropTypes.string,
    }),
    history: PropTypes.object,
    children: PropTypes.node.isRequired,
  };

  componentDidMount() {
    const { history } = this.props;
    if ('scrollRestoration' in window.history) {
      // The browser restores the position before Volto renders the page it
      // goes back to, and Volto then moves it. This component restores it.
      window.history.scrollRestoration = 'manual';
    }
    this.displayedKey = keyOf(history.location);
    this.lastAction = history.action;
    // history calls this after the URL changes, while the page that is left
    // is still shown at its scroll position.
    this.unlisten = history.listen((location, action) => {
      savePosition(this.displayedKey);
      this.displayedKey = keyOf(location);
      this.lastAction = action;
      this.cancelRestore();
    });
    window.addEventListener('pagehide', this.onPageHide);
    // A reload or a Back to this document: the server rendered the whole
    // page, listings included, so the position is restored right away.
    // history reports a POP for every document load, a new one included.
    const saved = readPositions()[this.displayedKey];
    if (isRestoringLoad() && saved !== undefined) {
      this.restore(saved);
    }
  }

  componentWillUnmount() {
    this.unlisten?.();
    this.cancelRestore();
    window.removeEventListener('pagehide', this.onPageHide);
  }

  onPageHide = () => {
    savePosition(this.displayedKey);
  };

  componentDidUpdate(prevProps) {
    const { location } = this.props;
    if (prevProps.location === undefined || location === prevProps.location) {
      return;
    }
    const noInitialBlocksFocus = // Do not scroll on /edit
      config.blocks?.initialBlocksFocus === null
        ? location?.pathname.slice(-5) !== '/edit'
        : true;
    if (!noInitialBlocksFocus) return;

    if (this.lastAction === 'POP') {
      const saved = readPositions()[keyOf(location)];
      if (saved !== undefined) {
        this.restore(saved);
        return;
      }
    }

    const isHash = location?.hash || location?.pathname.hash;
    if (!isHash && location?.pathname !== prevProps.location?.pathname) {
      window.scrollTo(0, 0);
    }
  }

  /**
   * Scrolls to `top`. On a client-side navigation, content that loads after
   * the page, such as listings, leaves the page too short for it at first:
   * then it scrolls again each time the page changes, until it has reached
   * `top` and the page has settled, the user scrolls, or the timeout ends.
   * The page can also shrink after reaching `top`: after a server render, a
   * listing empties while it fetches its results again.
   *
   * Themes such as Pastanaga give `html`, `body` and `#main` the height of
   * the window and let the content overflow them, so no element's size
   * tells that the page grew: DOM changes are watched as well.
   */
  restore(top) {
    this.cancelRestore();
    const root = document.documentElement;
    // While the page is too short, it is scrolled to its end, and the
    // browser's scroll anchoring would keep the footer in view as the listing
    // grows above it.
    root.style.overflowAnchor = 'none';
    const attempt = () => {
      const maxScroll = root.scrollHeight - window.innerHeight;
      window.scrollTo(0, Math.min(top, Math.max(maxScroll, 0)));
      if (maxScroll >= top && this.restoring && !this.restoring.settle) {
        this.restoring.settle = setTimeout(stop, RESTORE_SETTLE);
      }
    };
    const stop = () => this.cancelRestore();
    this.restoring = { stop, observers: [], timeout: null, settle: null };
    USER_SCROLL_EVENTS.forEach((type) =>
      window.addEventListener(type, stop, { passive: true }),
    );
    if (typeof ResizeObserver !== 'undefined') {
      const observer = new ResizeObserver(attempt);
      observer.observe(document.body);
      this.restoring.observers.push(observer);
    }
    if (typeof MutationObserver !== 'undefined') {
      const observer = new MutationObserver(attempt);
      observer.observe(document.body, { childList: true, subtree: true });
      this.restoring.observers.push(observer);
    }
    this.restoring.timeout = setTimeout(stop, RESTORE_TIMEOUT);
    attempt();
  }

  cancelRestore() {
    if (!this.restoring) return;
    const { stop, observers, timeout, settle } = this.restoring;
    this.restoring = null;
    observers.forEach((observer) => observer.disconnect());
    clearTimeout(timeout);
    clearTimeout(settle);
    USER_SCROLL_EVENTS.forEach((type) =>
      window.removeEventListener(type, stop),
    );
    document.documentElement.style.overflowAnchor = '';
  }

  render() {
    return this.props.children;
  }
}

export default compose(
  withRouter,
  connect((state) => ({
    location: state.loadProtector.location,
  })),
)(ScrollToTop);
