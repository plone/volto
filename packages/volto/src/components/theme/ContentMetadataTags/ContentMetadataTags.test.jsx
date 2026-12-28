import React from 'react';
import { render } from '@testing-library/react';
import configureStore from 'redux-mock-store';
import { Provider } from 'react-intl-redux';
import Helmet from '@plone/volto/helpers/Helmet/Helmet';
import ContentMetadataTags from './ContentMetadataTags';

const mockStore = configureStore([() => (next) => () => undefined]);

const renderTags = (content) => {
  const store = mockStore({
    intl: { locale: 'en', messages: {} },
    router: { location: { pathname: '/page' } },
    navroot: { data: {} },
    site: { data: {} },
  });

  render(
    <Provider store={store}>
      <ContentMetadataTags content={{ '@id': '/page', ...content }} />
    </Provider>,
  );

  const { title, metaTags } = Helmet.peek();
  const meta = (key) =>
    metaTags.find((tag) => tag.property === key || tag.name === key)?.content;

  return {
    title,
    description: meta('description'),
    ogTitle: meta('og:title'),
    ogDescription: meta('og:description'),
  };
};

describe('ContentMetadataTags', () => {
  it('removes soft hyphens from the title and description', () => {
    expect(
      renderTags({
        title: 'Hoch\u00ADschul\u00ADrat',
        description: 'Daten\u00ADver\u00ADarbeitung',
      }),
    ).toEqual({
      title: 'Hochschulrat',
      description: 'Datenverarbeitung',
      ogTitle: 'Hochschulrat',
      ogDescription: 'Datenverarbeitung',
    });
  });

  it('removes soft hyphens from the SEO and Open Graph fields', () => {
    expect(
      renderTags({
        title: 'Title',
        description: 'Description',
        seo_title: 'SEO ti\u00ADtle',
        seo_description: 'SEO de\u00ADscription',
        opengraph_title: 'OG ti\u00ADtle',
        opengraph_description: 'OG de\u00ADscription',
      }),
    ).toEqual({
      title: 'SEO title',
      description: 'SEO description',
      ogTitle: 'OG title',
      ogDescription: 'OG description',
    });
  });

  it('renders content without a description', () => {
    const tags = renderTags({ title: 'Title', description: null });

    expect(tags.ogTitle).toBe('Title');
    expect(tags.ogDescription).toBeUndefined();
  });
});
