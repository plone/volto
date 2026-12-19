describe('Search in a multilingual site', () => {
  beforeEach(() => {
    cy.intercept('GET', '/**/@search*').as('search');
    cy.autologin();
    // given the same page in English and in Italian
    cy.createContent({
      contentType: 'Document',
      contentId: 'kaleidoscope',
      contentTitle: 'Kaleidoscope in English',
      path: '/en',
    });
    cy.createContent({
      contentType: 'Document',
      contentId: 'kaleidoscope',
      contentTitle: 'Kaleidoscope in Italiano',
      path: '/it',
    });
  });

  it('The search page shows only the results in the language of its path', () => {
    // the server renders the results
    cy.visit('/it/search?SearchableText=Kaleidoscope');

    cy.get('#content-core').findByText('Kaleidoscope in Italiano');
    cy.get('#content-core')
      .contains('Kaleidoscope in English')
      .should('not.exist');
  });

  it('The search widget shows only the results in the current language', () => {
    cy.visit('/en');
    cy.get('input[name="SearchableText"]').type('Kaleidoscope{enter}');
    cy.wait('@search');

    cy.get('#content-core').findByText('Kaleidoscope in English');
    cy.get('#content-core')
      .contains('Kaleidoscope in Italiano')
      .should('not.exist');
  });
});
