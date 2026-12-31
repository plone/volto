describe('Search tags in a multilingual site', () => {
  const subpathPrefix = Cypress.env('subpathPrefix') || '';

  beforeEach(() => {
    cy.intercept(
      'GET',
      '/**/@vocabularies/plone.app.vocabularies.Keywords*',
    ).as('tags');
    cy.autologin();
    cy.setRegistry('plone.subjects_of_navigation_root', true);
    cy.createContent({
      contentType: 'Document',
      contentId: 'kaleidoscope',
      contentTitle: 'Kaleidoscope in English',
      path: '/en',
      bodyModifier: (body) => ({ ...body, subjects: ['Colours'] }),
    });
    cy.createContent({
      contentType: 'Document',
      contentId: 'kaleidoscope',
      contentTitle: 'Kaleidoscope in Italiano',
      path: '/it',
      bodyModifier: (body) => ({ ...body, subjects: ['Colori'] }),
    });
  });

  it('only shows and searches tags in the current language', () => {
    cy.visit('/it/search');
    cy.wait('@tags').then(({ request }) => {
      expect(request.url).to.include(
        '/it/@vocabularies/plone.app.vocabularies.Keywords',
      );
    });

    cy.get('#page-search').findByText('Colori');
    cy.get('#page-search').contains('Colours').should('not.exist');
    cy.get('#page-search')
      .findByText('Colori')
      .should('have.attr', 'href', `${subpathPrefix}/it/search?Subject=Colori`);
  });
});
