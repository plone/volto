import { createIntl } from 'react-intl';
import {
  isBackendUnavailable,
  retryAfter,
  saveUnavailableMessage,
} from './saveUnavailable';

const intl = createIntl({ locale: 'en-GB', messages: {}, timeZone: 'UTC' });
const now = new Date('2026-12-19T14:31:10Z');

describe('isBackendUnavailable', () => {
  it('is true for 502, 503 and 504', () => {
    for (const status of [502, 503, 504]) {
      expect(isBackendUnavailable({ response: { status } })).toBe(true);
    }
  });

  it('is true without an answer', () => {
    expect(isBackendUnavailable({ code: 408, status: 408 })).toBe(true);
  });

  it('is false for other errors and redirects', () => {
    expect(isBackendUnavailable(null)).toBe(false);
    expect(isBackendUnavailable({ response: { status: 400 } })).toBe(false);
    expect(isBackendUnavailable({ response: { status: 500 } })).toBe(false);
    expect(isBackendUnavailable({ code: 301 })).toBe(false);
  });
});

describe('retryAfter', () => {
  it('reads seconds, rounded up to the minute', () => {
    const error = {
      response: { status: 503, headers: { 'retry-after': '30' } },
    };
    expect(retryAfter(error, now).toISOString()).toBe(
      '2026-12-19T14:32:00.000Z',
    );
  });

  it('reads an HTTP date', () => {
    const error = {
      response: {
        status: 503,
        headers: { 'retry-after': 'Sat, 19 Dec 2026 14:40:00 GMT' },
      },
    };
    expect(retryAfter(error, now).toISOString()).toBe(
      '2026-12-19T14:40:00.000Z',
    );
  });

  it('is a minute later without the header, or with a date in the past', () => {
    expect(retryAfter({}, now).toISOString()).toBe('2026-12-19T14:33:00.000Z');
    const error = {
      response: {
        status: 503,
        headers: { 'retry-after': 'Sat, 19 Dec 2026 14:00:00 GMT' },
      },
    };
    expect(retryAfter(error, now).toISOString()).toBe(
      '2026-12-19T14:33:00.000Z',
    );
  });
});

describe('saveUnavailableMessage', () => {
  it('shows the message of the server and when to save again', () => {
    const error = {
      response: {
        status: 503,
        headers: { 'retry-after': '30' },
        body: {
          type: 'ServiceUnavailable',
          message: 'Not saved, Plone is restarting.',
        },
      },
    };
    expect(saveUnavailableMessage(error, intl, now)).toEqual({
      title: 'Not saved',
      content:
        'Not saved, Plone is restarting. Your changes are still here. Save again after 14:32.',
    });
  });

  it('has a message of its own without one from the server', () => {
    expect(saveUnavailableMessage({ code: 408 }, intl, now).content).toBe(
      'The website cannot be reached right now. Your changes are still here. Save again after 14:33.',
    );
  });
});
