import React from 'react';
import { render } from '@testing-library/react';
import { IntlProvider } from 'react-intl';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import configureStore from 'redux-mock-store';
import { toast } from 'react-toastify';
import withSaveAsDraft from './withSaveAsDraft';

vi.mock('react-toastify', () => ({
  toast: { info: vi.fn(), warning: vi.fn(), dismiss: vi.fn() },
}));

const mockStore = configureStore();
const tokenFor = (sub) => `x.${btoa(JSON.stringify({ sub }))}.x`;
const schema = {
  properties: { title: {}, description: {}, secret: { widget: 'password' } },
};
const key = (user) => `volto-draft:${user}:/page/edit:Document`;
const toastId = `autosave-${key('admin')}`;

describe('withSaveAsDraft', () => {
  let store;
  let draftProps;
  const Form = (props) => {
    draftProps = props;
    return null;
  };
  const DraftForm = withSaveAsDraft({ forwardRef: false })(Form);
  const renderForm = ({ user = 'admin', autosave = true } = {}) =>
    render(
      <Provider
        store={mockStore({ userSession: { token: user && tokenFor(user) } })}
      >
        <IntlProvider locale="en">
          <MemoryRouter initialEntries={['/page/edit']}>
            <DraftForm
              autosave={autosave}
              type="Document"
              pathname="/page/edit"
              schema={schema}
            />
          </MemoryRouter>
        </IntlProvider>
      </Provider>,
    );
  const stored = (user = 'admin') => JSON.parse(store.get(key(user)) ?? 'null');
  const storeDraft = (data, extra = {}) =>
    store.set(
      key('admin'),
      JSON.stringify({ data, date: new Date().toISOString(), ...extra }),
    );
  const askToRestore = (formData, updateCallback = vi.fn()) => {
    draftProps.checkSavedDraft(formData, updateCallback);
    vi.advanceTimersByTime(300);
    const [element, options] = toast.info.mock.calls.at(-1);
    return { updateCallback, confirm: element.props.content.props, options };
  };
  const saveDraft = (changes, modified) => {
    draftProps.onSaveDraft(() => changes, modified);
    vi.advanceTimersByTime(300);
  };

  beforeEach(() => {
    store = new Map();
    vi.stubGlobal('localStorage', {
      getItem: (k) => store.get(k) ?? null,
      setItem: (k, v) => store.set(k, String(v)),
      removeItem: (k) => store.delete(k),
    });
    vi.useFakeTimers();
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('does nothing for forms without the autosave prop', () => {
    renderForm({ autosave: false });
    expect(draftProps.checkSavedDraft).toBeUndefined();
    expect(draftProps.onSaveDraft).toBeUndefined();
  });

  it('does nothing without a logged in user', () => {
    renderForm({ user: null });
    expect(draftProps.onSaveDraft).toBeUndefined();
  });

  it('stores the changed fields per user, never passwords', () => {
    renderForm();
    saveDraft({ title: 'Changed', secret: 'hunter2', '@id': 'x' }, 'M1');
    expect(stored()).toMatchObject({
      data: { title: 'Changed' },
      modified: 'M1',
    });
    expect(store.size).toBe(1);

    saveDraft({});
    expect(stored()).toBeNull();
  });

  it('asks to restore with labelled buttons, until the editor answers', () => {
    storeDraft({ title: 'Draft' });
    renderForm();
    const { updateCallback, confirm, options } = askToRestore({
      title: 'Page',
      description: 'Theirs',
    });
    expect(options).toMatchObject({
      toastId,
      autoClose: false,
      closeButton: false,
      closeOnClick: false,
    });
    expect(confirm.userMessage).toMatch(/^You have unsaved changes from /);

    confirm.onRestore();
    expect(toast.dismiss).toHaveBeenCalledWith(toastId);
    expect(updateCallback).toHaveBeenCalledWith({ title: 'Draft' });
  });

  it('says when the content was saved by someone after the draft', () => {
    storeDraft({ title: 'Draft' }, { modified: 'M1' });
    renderForm();
    const { confirm } = askToRestore({ title: 'Page', modified: 'M2' });
    expect(confirm.userMessage).toMatch(/Someone saved this content/);
  });

  it('removes a draft that is already in the form', () => {
    storeDraft({ title: 'Page' });
    renderForm();
    draftProps.checkSavedDraft({ title: 'Page' }, vi.fn());
    vi.advanceTimersByTime(300);
    expect(toast.info).not.toHaveBeenCalled();
    expect(stored()).toBeNull();
  });

  it('keeps the draft while the editor types before answering', () => {
    storeDraft({ title: 'Draft' }, { modified: 'M1' });
    renderForm();
    askToRestore({ title: 'Page' });
    saveDraft({ description: 'New' }, 'M2');
    expect(stored()).toMatchObject({
      data: { title: 'Draft', description: 'New' },
      modified: 'M1',
    });
  });

  it('removes the draft on discard, cancel and close of the question', () => {
    storeDraft({ title: 'Draft' });
    const { unmount } = renderForm();
    const { confirm } = askToRestore({ title: 'Page' });
    confirm.onDiscard();
    expect(stored()).toBeNull();

    saveDraft({ title: 'Again' });
    draftProps.onCancelDraft();
    expect(stored()).toBeNull();

    toast.dismiss.mockClear();
    unmount();
    expect(toast.dismiss).toHaveBeenCalledWith(toastId);
  });

  it('asks when the schema arrives after the first render', () => {
    // Like Form: check for a draft once the schema is there.
    class LateForm extends React.Component {
      componentDidUpdate(prevProps) {
        if (!prevProps.schema && this.props.schema) {
          this.props.checkSavedDraft({ title: 'Page' }, () => {});
        }
      }
      render() {
        return null;
      }
    }
    const DraftLateForm = withSaveAsDraft({ forwardRef: false })(LateForm);
    const tree = (formSchema) => (
      <Provider
        store={mockStore({ userSession: { token: tokenFor('admin') } })}
      >
        <IntlProvider locale="en">
          <MemoryRouter initialEntries={['/page/edit']}>
            <DraftLateForm
              autosave
              type="Document"
              pathname="/page/edit"
              schema={formSchema}
            />
          </MemoryRouter>
        </IntlProvider>
      </Provider>
    );
    storeDraft({ title: 'Draft' });
    const { rerender } = render(tree(undefined));
    rerender(tree(schema));
    vi.advanceTimersByTime(300);
    expect(toast.info).toHaveBeenCalledTimes(1);
  });

  it('warns once when the browser cannot store the draft', () => {
    renderForm();
    vi.stubGlobal('localStorage', {
      getItem: () => null,
      setItem: () => {
        throw new Error('QuotaExceededError');
      },
      removeItem: () => {},
    });
    saveDraft({ title: 'One' });
    saveDraft({ title: 'Two' });
    expect(toast.warning).toHaveBeenCalledTimes(1);
  });
});
