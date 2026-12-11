describe('Search tags in a multilingual site', () => {
  const subpathPrefix = Cypress.env('subpathPrefix') || '';

  beforeEach(() => {
    cy.intercept(
      'GET',
      '/**/@vocabularies/plone.app.vocabularies.Keywords*',
    ).as('tags');
    cy.autologin();
    // given only the tags used in the language
    cy.setRegistry('plone.subjects_of_navigation_root', true);
    // and a page with a tag in English and one in Italian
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

  it('The search page only shows the tags used in its language', () => {
    cy.visit('/it/search');
    cy.wait('@tags');

    cy.get('#page-search').findByText('Colori');
    cy.get('#page-search').contains('Colours').should('not.exist');
    // and a tag searches in the same language
    cy.get('#page-search')
      .findByText('Colori')
      .should('have.attr', 'href', `${subpathPrefix}/it/search?Subject=Colori`);
  });
});
