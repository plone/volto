describe('ControlPanel: Dexterity Content-Types Schema', () => {
  const subpathPrefix = Cypress.env('subpathPrefix') || '';
  beforeEach(() => {
    cy.intercept('GET', `/**/*?expand*`).as('content');
    // given a logged in editor
    // add a new dexterity content-type for Book
    // and edit it's initial layout
    cy.visit('/');
    cy.autologin();
    cy.visit('/controlpanel/content-types');
    cy.wait('@content');
  });

  it('Add Bike content-type with custom schema', () => {
    // Add Bike content-type
    cy.contains('button', 'Add content type').click();
    cy.get('[role="dialog"] input').first().type('Bike');
    cy.get('[role="dialog"] textarea').type('Bike content-type');
    cy.contains('button', 'Create and add fields').click();
    cy.url().should('include', '/controlpanel/content-types/bike/fields');

    // Go to schema
    cy.get(
      `.toolbar a[href="${subpathPrefix}/controlpanel/dexterity-types/bike/schema"]`,
    ).click();
    cy.get('#page-controlpanel-schema').contains('Bike Schema');

    // Add field
    cy.get('button[id=addfield]').click();
    cy.wait(2000);
    cy.get('.modal div[id="field-factory"]').click().type('Choice{enter}');
    cy.get('.modal input[id="field-title"]')
      .type('Color')
      .should('have.value', 'Color');
    cy.get('.modal .actions button[aria-label="Save"]').click();

    // Add fieldset
    cy.get('.tabular.menu .item-add button').click();
    cy.get('.modal input[id="field-title"]')
      .type('Specifications')
      .should('have.value', 'Specifications');
    cy.get('.modal input[id="field-id"]')
      .type('specifications')
      .should('have.value', 'specifications')
      .blur();
    cy.get('.modal .actions button[aria-label="Save"]').click();

    // Edit field
    cy.get(
      '[data-rbd-draggable-id="color"] .toolbar button[aria-label="Edit"]',
    ).click();
    cy.get('.modal .react-select-container .react-select__input').type(
      'Specifications{enter}',
    );
    cy.get('.modal textarea[id="field-values"]').type(
      'Blue{enter}Red{enter}Green',
    );
    cy.get('.modal label[for="field-required"]').click();
    cy.get('.modal .actions button[aria-label="Save"]').click();
    cy.get('[data-rbd-draggable-id="Specifications"]').click();
    cy.get(
      '.react-select-container[id="field-color"] .react-select__input',
    ).type('Red{enter}');

    // Save
    cy.get('#toolbar-save').click();

    cy.visit('/');
    cy.wait('@content');

    // Add a bike
    cy.get('#toolbar-add').click();
    cy.get('#toolbar-add-bike').click();
    cy.get('input[name="title"]').type('Kona').should('have.value', 'Kona');
    cy.get('.formtabs button').contains('Specifications').click();
    cy.get(
      '.react-select-container[id="field-color"] .react-select__input',
    ).type('Green{enter}');

    // then a new bike has been created
    cy.get('#toolbar-save').click();
    cy.url().should('eq', Cypress.config().baseUrl + '/kona');
    cy.contains('Kona');
  });
});
