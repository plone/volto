import React from 'react';
import renderer, { act } from 'react-test-renderer';
import configureStore from 'redux-mock-store';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';

import SearchTags from './SearchTags';

const mockStore = configureStore();

const render = (store, pathname = '/search') => {
  let component;
  act(() => {
    component = renderer.create(
      <Provider store={store}>
        <MemoryRouter initialEntries={[pathname]}>
          <SearchTags />
        </MemoryRouter>
      </Provider>,
    );
  });
  return component;
};

const vocabularyRequests = (store) =>
  store
    .getActions()
    .filter(({ type }) => type === 'GET_VOCABULARY')
    .map(({ request }) => request.path);

const navrootRequests = (store) =>
  store
    .getActions()
    .filter(({ type }) => type === 'GET_NAVROOT')
    .map(({ request }) => request.path);

describe('SearchTags', () => {
  it('renders a search tags component', () => {
    const store = mockStore({
      navroot: { data: {} },
      vocabularies: {
        '/@vocabularies/plone.app.vocabularies.Keywords': {
          items: [{ label: 'Tag 1' }, { label: 'Tag 2' }],
        },
      },
    });
    const component = render(store);
    const json = component.toJSON();
    expect(json).toMatchSnapshot();
    expect(vocabularyRequests(store)).toEqual([
      '/@vocabularies/plone.app.vocabularies.Keywords?b_start=0',
    ]);
  });

  it('only shows the tags of the language on a multilingual site', () => {
    const store = mockStore({
      navroot: {
        data: { navroot: { '@id': 'http://localhost:3000/it/' } },
      },
      vocabularies: {
        '/it/@vocabularies/plone.app.vocabularies.Keywords': {
          items: [{ label: 'Etichetta' }],
        },
      },
    });
    const component = render(store, '/it/search');
    expect(vocabularyRequests(store)).toEqual([
      '/it/@vocabularies/plone.app.vocabularies.Keywords?b_start=0',
    ]);
    const link = component.root.findByType('a');
    expect(link.props.href).toBe('/it/search?Subject=Etichetta');
  });

  it('waits for the navigation root', () => {
    const store = mockStore({ navroot: { data: {} }, vocabularies: {} });
    render(store, '/it/search');
    expect(vocabularyRequests(store)).toEqual([]);
    expect(navrootRequests(store)).toEqual(['/it/@navroot']);
  });
});
