/**
 * Drafts of the edit and add forms, kept in the browser (`localStorage`).
 * Every function here works without storage (blocked, full, server side) and
 * never throws.
 * @module helpers/Utils/draftStorage
 */

const PREFIX = 'volto-draft:';

/** Drafts older than this are removed. */
export const DRAFT_MAX_AGE = 7 * 24 * 60 * 60 * 1000;

export type Draft = {
  /** The fields the editor changed. */
  data: Record<string, unknown>;
  /** When the draft was written (ISO date). */
  date: string;
  /** `modified` of the content when editing started, if any. */
  modified?: string | null;
};

export const draftKey = (userId: string, formKey: string) =>
  `${PREFIX}${userId}:${formKey}`;

function getStorage(): Storage | null {
  try {
    return typeof window === 'undefined' ? null : window.localStorage;
  } catch {
    return null;
  }
}

const isDraft = (value: unknown): value is Draft =>
  !!value &&
  typeof value === 'object' &&
  !!(value as Draft).data &&
  typeof (value as Draft).data === 'object' &&
  !Number.isNaN(Date.parse((value as Draft).date));

export function removeDraft(key: string): void {
  try {
    getStorage()?.removeItem(key);
  } catch {
    // Nothing to do without storage.
  }
}

/**
 * The draft stored under `key`.  An expired or unreadable draft is removed.
 */
export function readDraft(key: string, now = Date.now()): Draft | null {
  const storage = getStorage();
  if (!storage) return null;
  let draft: unknown = null;
  try {
    const value = storage.getItem(key);
    if (value === null) return null;
    draft = JSON.parse(value);
  } catch {
    draft = null;
  }
  if (!isDraft(draft) || now - Date.parse(draft.date) > DRAFT_MAX_AGE) {
    removeDraft(key);
    return null;
  }
  return draft;
}

/**
 * Store a draft.  False when it could not be stored (storage full or blocked).
 */
export function writeDraft(key: string, draft: Draft): boolean {
  const storage = getStorage();
  if (!storage) return false;
  try {
    storage.setItem(key, JSON.stringify(draft));
    return true;
  } catch {
    return false;
  }
}

const isLegacyDraft = (storage: Storage, key: string) => {
  try {
    const value = JSON.parse(storage.getItem(key) || '');
    return !!value && typeof value === 'object' && 'autoSaveDate' in value;
  } catch {
    return false;
  }
};

/**
 * Remove expired and unreadable drafts, and the drafts of Volto 19.8 and
 * earlier (keys starting with `form-`), which could hold the fields of any
 * form, passwords included.
 */
export function purgeDrafts(now = Date.now()): void {
  const storage = getStorage();
  if (!storage) return;
  const keys: string[] = [];
  try {
    for (let i = 0; i < storage.length; i++) {
      const key = storage.key(i);
      if (key) keys.push(key);
    }
  } catch {
    return;
  }
  keys.forEach((key) => {
    if (key.startsWith(PREFIX)) {
      readDraft(key, now);
    } else if (key.startsWith('form-') && isLegacyDraft(storage, key)) {
      removeDraft(key);
    }
  });
}
