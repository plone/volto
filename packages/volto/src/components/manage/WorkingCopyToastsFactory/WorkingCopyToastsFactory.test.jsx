import React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { Provider } from 'react-intl-redux';
import { MemoryRouter } from 'react-router-dom';
import { Slide, ToastContainer } from 'react-toastify';
import configureStore from 'redux-mock-store';
import WorkingCopyToastsFactory from './WorkingCopyToastsFactory';

const store = configureStore()({ intl: { locale: 'en', messages: {} } });

const baseline = { '@id': '/document', title: 'Baseline' };
const workingCopy = {
  '@id': '/working_copy_of_document',
  title: 'Working copy',
  creator_name: 'admin',
  created: '2026-12-24T08:00:00+00:00',
};

const App = ({ content }) => (
  <Provider store={store}>
    <MemoryRouter>
      <WorkingCopyToastsFactory content={content} />
      <ToastContainer closeOnClick transition={Slide} />
    </MemoryRouter>
  </Provider>
);

const wait = () =>
  act(() => new Promise((resolve) => setTimeout(resolve, 100)));

test('shows the toast of the baseline after a click on the link to it', async () => {
  const { rerender } = render(
    <App
      content={{
        ...workingCopy,
        working_copy: workingCopy,
        working_copy_of: baseline,
      }}
    />,
  );
  const link = await screen.findByRole('link', { name: 'Baseline' });
  expect(screen.getByRole('alert')).toHaveTextContent(
    'This is a working copy of Baseline',
  );

  fireEvent.click(link);
  await wait();
  rerender(<App content={{ ...baseline, working_copy: workingCopy }} />);
  await wait();

  expect(screen.getByRole('alert')).toHaveTextContent(
    'This has an ongoing working copy in Working copy',
  );
});
