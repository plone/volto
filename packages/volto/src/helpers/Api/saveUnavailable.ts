/**
 * A save that failed because Plone or Volto is down.
 * @module helpers/Api/saveUnavailable
 */

import { defineMessages, type IntlShape } from 'react-intl';

const UNAVAILABLE_STATUSES = [502, 503, 504];
const DEFAULT_RETRY_SECONDS = 60;

const messages = defineMessages({
  notSaved: {
    id: 'Not saved',
    defaultMessage: 'Not saved',
  },
  unreachable: {
    id: 'The website cannot be reached right now.',
    defaultMessage: 'The website cannot be reached right now.',
  },
  saveAgainAfter: {
    id: 'Your changes are still here. Save again after {time}.',
    defaultMessage: 'Your changes are still here. Save again after {time}.',
  },
});

type ApiError = {
  code?: number | string;
  status?: number;
  response?: {
    status?: number;
    statusCode?: number;
    body?: { message?: unknown } | null;
    headers?: Record<string, string | undefined>;
  };
};

/**
 * True when a request failed with a 502, 503 or 504, or got no answer at all
 * (`Api` rejects that one with a 408 without a response).
 */
export function isBackendUnavailable(error?: ApiError | null): boolean {
  if (!error) return false;
  if (!error.response) {
    // Redirects are rejected without a response too.
    return ![301, 302].includes(error.code as number);
  }
  const status = error.response.status ?? error.response.statusCode;
  return UNAVAILABLE_STATUSES.includes(status as number);
}

/**
 * When to try again: from `Retry-After` (seconds or an HTTP date), otherwise
 * in a minute.  Rounded up to the full minute, as it is shown as a clock time.
 */
export function retryAfter(error?: ApiError | null, now = new Date()): Date {
  const header = error?.response?.headers?.['retry-after']?.trim();
  let time = now.getTime() + DEFAULT_RETRY_SECONDS * 1000;
  if (header && /^\d+$/.test(header)) {
    time = now.getTime() + parseInt(header, 10) * 1000;
  } else if (header && Date.parse(header) > now.getTime()) {
    time = Date.parse(header);
  }
  return new Date(Math.ceil(time / 60000) * 60000);
}

/**
 * Title and text of the toast for a save that failed because the backend is
 * down: the message of the server (such as the `ServiceUnavailable` JSON of a
 * cache in front of Plone) or a general one, and when to save again.
 */
export function saveUnavailableMessage(
  error: ApiError,
  intl: IntlShape,
  now = new Date(),
): { title: string; content: string } {
  const serverMessage = error.response?.body?.message;
  const time = intl.formatTime(retryAfter(error, now), {
    hour: '2-digit',
    minute: '2-digit',
  });
  return {
    title: intl.formatMessage(messages.notSaved),
    content: [
      typeof serverMessage === 'string' && serverMessage
        ? serverMessage
        : intl.formatMessage(messages.unreachable),
      intl.formatMessage(messages.saveAgainAfter, { time }),
    ].join(' '),
  };
}
