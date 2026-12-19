import {
  DRAFT_MAX_AGE,
  draftKey,
  purgeDrafts,
  readDraft,
  removeDraft,
  writeDraft,
} from './draftStorage';

const now = Date.parse('2026-12-19T12:00:00Z');
const key = draftKey('admin', '/page/edit:Document');
const draft = (age = 0) => ({
  data: { title: 'Draft' },
  date: new Date(now - age).toISOString(),
  modified: null,
});

describe('draftStorage', () => {
  let store: Map<string, string>;

  beforeEach(() => {
    store = new Map();
    vi.stubGlobal('localStorage', {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => store.set(k, String(v)),
      removeItem: (k: string) => store.delete(k),
      key: (i: number) => [...store.keys()][i] ?? null,
      get length() {
        return store.size;
      },
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('stores drafts per user and form', () => {
    expect(key).toBe('volto-draft:admin:/page/edit:Document');
    expect(writeDraft(key, draft())).toBe(true);
    expect(readDraft(key, now)).toEqual(draft());
    removeDraft(key);
    expect(readDraft(key, now)).toBeNull();
  });

  it('removes unreadable and expired drafts when reading them', () => {
    store.set(key, '{broken');
    expect(readDraft(key, now)).toBeNull();
    expect(store.has(key)).toBe(false);

    store.set(key, JSON.stringify({ title: 'no data' }));
    expect(readDraft(key, now)).toBeNull();
    expect(store.has(key)).toBe(false);

    writeDraft(key, draft(DRAFT_MAX_AGE + 1));
    expect(readDraft(key, now)).toBeNull();
    expect(store.has(key)).toBe(false);
  });

  it('reports a draft that cannot be stored', () => {
    vi.stubGlobal('localStorage', {
      setItem: () => {
        throw new Error('QuotaExceededError');
      },
    });
    expect(writeDraft(key, draft())).toBe(false);
  });

  it('works without storage', () => {
    vi.stubGlobal('localStorage', {
      getItem: () => {
        throw new Error('SecurityError');
      },
      removeItem: () => {
        throw new Error('SecurityError');
      },
    });
    expect(readDraft(key, now)).toBeNull();
    expect(() => removeDraft(key)).not.toThrow();
    expect(() => purgeDrafts(now)).not.toThrow();
  });

  it('purges old drafts and the drafts of earlier versions', () => {
    const fresh = draftKey('admin', '/fresh/edit:Document');
    const expired = draftKey('admin', '/old/edit:Document');
    writeDraft(fresh, draft());
    writeDraft(expired, draft(DRAFT_MAX_AGE + 1));
    store.set(
      'form-/change-password',
      JSON.stringify({ oldPassword: 'secret', autoSaveDate: new Date(now) }),
    );
    store.set('form-of-another-app', JSON.stringify({ value: 1 }));

    purgeDrafts(now);

    expect([...store.keys()].sort()).toEqual(['form-of-another-app', fresh]);
  });
});
