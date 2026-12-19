import React from 'react';
import { render } from '@testing-library/react';
import { IntlProvider } from 'react-intl';
import { MemoryRouter } from 'react-router-dom';
import { toast } from 'react-toastify';
import config from '@plone/volto/registry';
import withSaveAsDraft from './withSaveAsDraft';

vi.mock('react-toastify', () => ({
  toast: { info: vi.fn(), dismiss: vi.fn() },
}));

const schema = { properties: { title: {} } };
const formId = 'form-Document-/page';

describe('withSaveAsDraft', () => {
  let draftProps;
  const Form = (props) => {
    draftProps = props;
    return null;
  };
  const DraftForm = withSaveAsDraft({ forwardRef: false })(Form);
  const renderForm = () =>
    render(
      <IntlProvider locale="en">
        <MemoryRouter initialEntries={['/page/edit']}>
          <DraftForm
            isEditForm
            type="Document"
            pathname="/page"
            schema={schema}
          />
        </MemoryRouter>
      </IntlProvider>,
    );

  beforeEach(() => {
    const store = new Map();
    vi.stubGlobal('localStorage', {
      getItem: (key) => store.get(key) ?? null,
      setItem: (key, value) => store.set(key, String(value)),
      removeItem: (key) => store.delete(key),
    });
    vi.useFakeTimers();
    vi.clearAllMocks();
    config.experimental = {
      ...config.experimental,
      saveAsDraft: { enabled: true },
    };
    localStorage.setItem(
      formId,
      JSON.stringify({ title: 'Draft', autoSaveDate: new Date() }),
    );
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    config.experimental.saveAsDraft.enabled = false;
  });

  const askToRestore = () => {
    const updateCallback = vi.fn();
    draftProps.checkSavedDraft({ title: 'Page' }, updateCallback);
    vi.advanceTimersByTime(300);
    const [element, options] = toast.info.mock.calls[0];
    return { updateCallback, confirm: element.props.content.props, options };
  };

  it('keeps the restore question open until the editor answers', () => {
    renderForm();
    const { updateCallback, confirm, options } = askToRestore();
    expect(options).toEqual({
      autoClose: false,
      toastId: `autosave-${formId}`,
    });

    confirm.onUpdate();
    expect(toast.dismiss).toHaveBeenCalledWith(`autosave-${formId}`);
    expect(updateCallback).toHaveBeenCalledWith({ title: 'Draft' });
  });

  it('closes the restore question on cancel and when the form closes', () => {
    const { unmount } = renderForm();
    const { confirm } = askToRestore();

    confirm.onClose();
    expect(toast.dismiss).toHaveBeenCalledTimes(1);

    unmount();
    expect(toast.dismiss).toHaveBeenCalledTimes(2);
    expect(toast.dismiss).toHaveBeenLastCalledWith(`autosave-${formId}`);
  });
});
