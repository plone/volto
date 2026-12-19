import React from 'react';
import renderer from 'react-test-renderer';
import configureStore from 'redux-mock-store';
import { Provider } from 'react-intl-redux';

import ImageSidebar from './ImageSidebar';

vi.mock('@plone/volto/components/manage/Form');

const mockStore = configureStore();

it('renders an Image Block Sidebar component', () => {
  const store = mockStore({
    content: {
      create: {},
      data: {},
    },
    site: {
      data: { 'plone.allowed_sizes': ['preview 400:65536', 'listing 16:16'] },
    },
    intl: {
      locale: 'en',
      messages: {},
    },
  });
  const component = renderer.create(
    <Provider store={store}>
      <ImageSidebar
        data={{ url: 'image', alt: 'alternate text' }}
        block="1234"
        pathname="/news"
        onChangeBlock={() => {}}
        openObjectBrowser={() => {}}
        resetSubmitUrl={() => {}}
      />
    </Provider>,
  );
  const json = component.toJSON();
  expect(json).toMatchSnapshot();
});
