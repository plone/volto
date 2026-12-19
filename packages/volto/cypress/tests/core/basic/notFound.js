describe('Not found Tests', () => {
  it('A backend view that is not content answers with a 404', function () {
    cy.request({ url: '/accessibility-info', failOnStatusCode: false })
      .its('status')
      .should('eq', 404);
  });

  it('A backend view that is not content shows the not found page', function () {
    cy.visit('/accessibility-info', { failOnStatusCode: false });
    cy.get('body').should('have.class', 'page-not-found');
    cy.get('h1').should('contain', 'This page does not seem to exist…');
  });
});
