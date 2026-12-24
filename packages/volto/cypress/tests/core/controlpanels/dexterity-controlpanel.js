describe('ControlPanel: Content Types', () => {
  beforeEach(() => {
    cy.intercept('GET', `/**/*?expand*`).as('content');
    // given a logged in editor
    // and a folder that contains a document
    // and the folder contents view
    cy.visit('/');
    cy.autologin();
    cy.visit('/controlpanel/dexterity-types');
    cy.wait('@content');
  });

  it('Changing name of the Page content type', () => {
    // The old URL goes to the new control panel
    cy.url().should('include', '/controlpanel/content-types');
    cy.contains('[role="rowheader"]', 'Document').click();
    cy.url().should('include', '/controlpanel/content-types/Document/settings');

    cy.get('#page-content-types [role="tabpanel"] input[type="text"]')
      .first()
      .clear()
      .type('Page1');
    cy.get('#page-content-types [role="tabpanel"] textarea').type(
      'This is Page Content Type',
    );
    cy.contains('#page-content-types button', 'Save').click();
    cy.contains('Page1 saved');

    cy.visit('/controlpanel/content-types');
    cy.contains('[role="rowheader"]', 'Document').should('contain', 'Page1');
  });
});
