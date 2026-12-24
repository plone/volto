import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import configureStore from 'redux-mock-store';
import { Provider } from 'react-intl-redux';
import { MemoryRouter } from 'react-router-dom';
import UndoControlpanel from './UndoControlpanel';

const api = vi.hoisted(() => ({ get: vi.fn(), patch: vi.fn() }));
vi.mock('@plone/volto/helpers/Api/Api', () => ({
  default: class {
    get = api.get;
    patch = api.patch;
  },
}));
vi.mock('@plone/volto/components/manage/Toolbar/Toolbar', () => ({
  default: () => <div />,
}));

const store = configureStore()({ intl: { locale: 'en', messages: {} } });

function renderPanel() {
  render(
    <Provider store={store}>
      <MemoryRouter>
        <UndoControlpanel />
        <div id="toolbar" />
      </MemoryRouter>
    </Provider>,
  );
}

describe('UndoControlpanel', () => {
  beforeEach(() => {
    api.get.mockReset().mockResolvedValue([
      {
        id: 'QStrR0RRc0M5TjA9',
        description: '/Plone/PATCH_application_json_ Edited news',
        username: '/Plone/acl_users editor',
        time: '2026-12-24T10:15:02',
        size: 2216,
      },
    ]);
    api.patch.mockReset().mockResolvedValue(undefined);
  });

  it("lists the transactions through Volto's Api", async () => {
    renderPanel();

    expect(await screen.findByText('Edited news')).toBeInTheDocument();
    expect(screen.getByText('editor')).toBeInTheDocument();
    expect(api.get).toHaveBeenCalledWith('/@transactions', {
      data: undefined,
      params: undefined,
    });
  });

  it('undoes the selected transactions after asking', async () => {
    renderPanel();
    await screen.findByText('Edited news');

    fireEvent.click(screen.getAllByRole('checkbox').at(-1)!);
    fireEvent.click(screen.getByRole('button', { name: /^Undo/ }));
    const dialog = await screen.findByRole('dialog');
    expect(api.patch).not.toHaveBeenCalled();
    fireEvent.click(
      [...dialog.querySelectorAll('button')].find((button) =>
        /^Undo/.test(button.textContent ?? ''),
      )!,
    );

    await waitFor(() =>
      expect(api.patch).toHaveBeenCalledWith('/@transactions', {
        data: { transaction_ids: ['QStrR0RRc0M5TjA9'] },
        params: undefined,
      }),
    );
  });
});
