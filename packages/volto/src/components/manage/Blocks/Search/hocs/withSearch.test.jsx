import React from 'react';
import { render, act } from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { Provider } from 'react-intl-redux';
import configureStore from 'redux-mock-store';
import { vi } from 'vitest';
import config from '@plone/volto/registry';

import withSearch from './withSearch';

const mockStore = configureStore();

const createStore = () =>
  mockStore({
    querystringsearch: { subrequests: {} },
    intl: { locale: 'en', messages: {} },
  });

const baseData = {
  facets: [
    {
      '@id': 'facet-1',
      field: { value: 'portal_type', label: 'Type' },
      multiple: true,
      type: 'checkboxFacet',
    },
  ],
  query: {
    query: [
      {
        i: 'portal_type',
        o: 'plone.app.querystring.operation.selection.any',
        v: ['Document', 'News Item'],
      },
    ],
    sort_on: 'effective',
    sort_order: 'descending',
    b_size: 10,
  },
};

const renderWithSearch = (
  initialEntry = '/',
  options = { inputDelay: 300 },
) => {
  const seenSearchData = [];
  let latestProps;
  let latestLocation;

  const Probe = withSearch(options)(function Probe(props) {
    latestProps = props;
    latestLocation = useLocation();
    if (seenSearchData[seenSearchData.length - 1] !== props.searchData) {
      seenSearchData.push(props.searchData);
    }
    return null;
  });

  render(
    <Provider store={createStore()}>
      <MemoryRouter initialEntries={[initialEntry]}>
        <Probe id="search-1" data={baseData} />
      </MemoryRouter>
    </Provider>,
  );

  return {
    getProps: () => latestProps,
    getLocation: () => latestLocation,
    seenSearchData,
  };
};

describe('withSearch', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    config.blocks.blocksConfig.search = {
      ...config.blocks.blocksConfig.search,
      extensions: {
        facetWidgets: {
          types: [
            {
              id: 'checkboxFacet',
              title: 'Checkbox',
              valueToQuery: ({ value, facet }) =>
                value?.length
                  ? {
                      i: facet.field.value,
                      o: 'plone.app.querystring.operation.selection.any',
                      v: value,
                    }
                  : null,
            },
          ],
        },
      },
    };
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('initializes sortOn and sortOrder from URL query parameters', () => {
    const { getProps } = renderWithSearch(
      '/?sort_on=sortable_title&sort_order=ascending',
    );
    const props = getProps();

    expect(props.sortOn).toBe('sortable_title');
    expect(props.sortOrder).toBe('ascending');
    expect(props.searchData.sort_on).toBe('sortable_title');
    expect(props.searchData.sort_order).toBe('ascending');
  });

  it('initializes sortOn and sortOrder from URL hash parameters', () => {
    const { getProps } = renderWithSearch(
      '/#sort_on=sortable_title&sort_order=ascending',
    );
    const props = getProps();

    expect(props.sortOn).toBe('sortable_title');
    expect(props.sortOrder).toBe('ascending');
    expect(props.searchData.sort_on).toBe('sortable_title');
    expect(props.searchData.sort_order).toBe('ascending');
  });

  it('does not duplicate base query criteria for configured facets or fire a second searchData update on sort change', () => {
    const { getProps, seenSearchData } = renderWithSearch('/');

    const portalTypeCriteria = getProps().searchData.query.filter(
      (item) => item.i === 'portal_type',
    );
    expect(portalTypeCriteria).toHaveLength(1);

    const countBeforeSort = seenSearchData.length;

    act(() => {
      const props = getProps();
      props.setSortOrder('ascending');
      props.onTriggerSearch('', props.facets, 'effective', 'ascending');
    });

    expect(getProps().searchData.sort_order).toBe('ascending');
    const countAfterEffect = seenSearchData.length;
    expect(countAfterEffect).toBe(countBeforeSort + 1);

    act(() => {
      vi.advanceTimersByTime(300);
    });

    expect(seenSearchData).toHaveLength(countAfterEffect);
    expect(
      getProps().searchData.query.filter((item) => item.i === 'portal_type'),
    ).toHaveLength(1);
  });

  it('does not re-add base query criterion when user clears its facet', () => {
    const { getProps, seenSearchData } = renderWithSearch('/');

    act(() => {
      getProps().setFacets({ portal_type: [] });
      getProps().onTriggerSearch('', { portal_type: [] });
    });

    const countAfterEffect = seenSearchData.length;
    expect(
      getProps().searchData.query.filter((item) => item.i === 'portal_type'),
    ).toHaveLength(0);

    act(() => {
      vi.advanceTimersByTime(300);
    });

    expect(seenSearchData).toHaveLength(countAfterEffect);
    expect(
      getProps().searchData.query.filter((item) => item.i === 'portal_type'),
    ).toHaveLength(0);
  });

  it('preserves the selected sortOn when triggering a text search after timeout', () => {
    const { getProps, getLocation, seenSearchData } = renderWithSearch('/');

    act(() => {
      const props = getProps();
      props.setSortOn('sortable_title');
      props.onTriggerSearch('', props.facets, 'sortable_title');
      vi.advanceTimersByTime(300);
    });

    expect(getProps().sortOn).toBe('sortable_title');
    expect(getProps().searchData.sort_on).toBe('sortable_title');

    const countBeforeSearch = seenSearchData.length;

    act(() => {
      getProps().onTriggerSearch('plone');
      vi.advanceTimersByTime(300);
    });

    expect(seenSearchData).toHaveLength(countBeforeSearch + 1);
    expect(getProps().sortOn).toBe('sortable_title');
    expect(getProps().searchData.sort_on).toBe('sortable_title');
    expect(getLocation().search).toContain('sort_on=sortable_title');
    expect(getProps().searchData.query).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          i: 'SearchableText',
          v: 'plone',
        }),
      ]),
    );
  });

  it('preserves the selected sortOn when submitting a text search before the sort timeout fires', () => {
    const { getProps, getLocation } = renderWithSearch('/');

    act(() => {
      const props = getProps();
      props.setSortOn('sortable_title');
      props.onTriggerSearch('', props.facets, 'sortable_title');
    });

    // Submit text search before the 300ms sort timeout finishes
    act(() => {
      getProps().onTriggerSearch('plone');
      vi.advanceTimersByTime(300);
    });

    expect(getProps().sortOn).toBe('sortable_title');
    expect(getProps().searchData.sort_on).toBe('sortable_title');
    expect(getLocation().search).toContain('sort_on=sortable_title');
    expect(getProps().searchData.query).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          i: 'SearchableText',
          v: 'plone',
        }),
      ]),
    );
  });

  it('preserves sort_on and sort_order loaded from URL across subsequent text searches', () => {
    const { getProps, getLocation } = renderWithSearch(
      '/?sort_on=sortable_title&sort_order=ascending',
    );

    act(() => {
      getProps().onTriggerSearch('plone');
      vi.advanceTimersByTime(300);
    });

    expect(getProps().sortOn).toBe('sortable_title');
    expect(getProps().sortOrder).toBe('ascending');
    expect(getProps().searchData.sort_on).toBe('sortable_title');
    expect(getProps().searchData.sort_order).toBe('ascending');
    expect(getLocation().search).toContain('sort_on=sortable_title');
    expect(getLocation().search).toContain('sort_order=ascending');
  });
});
