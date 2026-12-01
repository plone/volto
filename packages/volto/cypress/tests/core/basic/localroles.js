describe('Local Roles Bodyclass Test', () => {
  beforeEach(() => {
    cy.intercept('GET', `/**/*?expand*`).as('content');
    // give a logged in editor and the site root
    cy.autologin();
    cy.visit('/');
    cy.wait('@content');
  });

  it('As a user I have my current roles on as classes on the body', function () {
    cy.visit('/events');
    cy.get('body').should('have.class', 'userrole-authenticated');
    cy.get('body').should('have.class', 'userrole-manager');
    cy.get('body').should('have.class', 'userrole-owner');
  });

  it('As a anonymous visitor I have the body class .userrole-anonymous', function () {
    cy.intercept('POST', '/**/@logout').as('logout');
    cy.visit('/logout');
    cy.wait('@logout');

    cy.visit('/events');
    cy.get('body').should('have.class', 'userrole-anonymous');
    cy.get('body').should('not.have.class', 'userrole-authenticated');
  });
});
