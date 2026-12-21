import { toast } from 'react-toastify';
import { createIntl } from 'react-intl';
import { showSaveUnavailableToast } from './saveUnavailableToast';

vi.mock('react-toastify', () => ({
  toast: {
    error: vi.fn(() => 'new-id'),
    update: vi.fn(),
    isActive: vi.fn(),
  },
}));

const intl = createIntl({ locale: 'en', messages: {} });
const error = { response: { status: 503 } };

describe('showSaveUnavailableToast', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('shows a toast that stays', () => {
    expect(showSaveUnavailableToast(error, intl)).toBe('new-id');
    expect(toast.error).toHaveBeenCalledWith(expect.anything(), {
      autoClose: false,
    });
  });

  it('updates the open toast instead of showing a second one', () => {
    toast.isActive.mockReturnValue(true);
    expect(showSaveUnavailableToast(error, intl, 'old-id')).toBe('old-id');
    expect(toast.update).toHaveBeenCalledWith('old-id', {
      render: expect.anything(),
      autoClose: false,
    });
    expect(toast.error).not.toHaveBeenCalled();
  });

  it('shows a new toast when the editor closed the old one', () => {
    toast.isActive.mockReturnValue(false);
    expect(showSaveUnavailableToast(error, intl, 'old-id')).toBe('new-id');
    expect(toast.update).not.toHaveBeenCalled();
  });
});
