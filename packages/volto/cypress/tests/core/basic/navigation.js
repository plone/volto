describe('Navigation', () => {
  const subpathPrefix = Cypress.env('subpathPrefix') || '';

  beforeEach(() => {
    cy.intercept('GET', `/**/*?expand*`).as('content');
    cy.autologin();
    cy.createContent({
      contentType: 'Document',
      contentId: 'my-page',
      contentTitle: 'My Page',
    });
    cy.visit('/');
    cy.wait('@content');
  });
  it('Given an private page, when I logout it is not present in nav anymore', function () {
    cy.findByLabelText('Personal tools').click();
    cy.get('#toolbar-logout').click();
    cy.wait(1000);
    cy.get('#navigation a.item').contains('My Page').should('not.exist');
  });

  it('keeps the current route until the next page content is loaded for issue 1528', () => {
    cy.intercept('GET', '/**/my-page?expand*', (req) => {
      req.continue((res) => {
        res.setDelay(1000);
      });
    }).as('myPageContent');

    cy.get('#navigation a.item').contains('My Page').click();
    cy.location('pathname').should('eq', `${subpathPrefix}/`);
    cy.wait('@myPageContent');
    cy.location('pathname').should('eq', `${subpathPrefix}/my-page`);
  });

  it('keeps the latest page visible when an older navigation finishes last for issue 1528', () => {
    cy.createContent({
      contentType: 'Document',
      contentId: 'second-page',
      contentTitle: 'Second Page',
    });
    cy.visit('/');
    cy.wait('@content');

    const firstPageRequested = cy.stub().as('firstPageRequested');
    let releaseFirstPage;
    let firstPageUrl;
    const firstPageResponse = new Cypress.Promise((resolve) => {
      releaseFirstPage = resolve;
    });
    cy.intercept('GET', '/**/my-page?expand*', (req) => {
      firstPageUrl = req.url;
      firstPageRequested();
      req.continue(() => firstPageResponse);
    }).as('firstPageContent');

    cy.get('#navigation a.item').contains('My Page').click();
    cy.get('@firstPageRequested').should('have.been.calledOnce');
    cy.get('#navigation a.item').contains('Second Page').click();
    cy.findByRole('heading', { name: 'Second Page' }).should('be.visible');

    const contentIds = [];
    let unsubscribe;
    cy.window().then(({ store }) => {
      unsubscribe = store.subscribe(() => {
        contentIds.push(store.getState().content.data?.['@id']);
      });
    });
    cy.then(() => releaseFirstPage());
    let firstPageId;
    cy.wait('@firstPageContent').then(({ response }) => {
      expect(response.statusCode).to.eq(200);
      firstPageId = response.body['@id'];
    });
    // The proxy can finish before the browser receives the response.
    cy.window().should((win) => {
      expect(
        win.performance.getEntriesByName(firstPageUrl, 'resource'),
        'first response received by the browser',
      ).to.have.length.greaterThan(0);
    });
    cy.location('pathname').should('eq', `${subpathPrefix}/second-page`);
    cy.findByRole('heading', { name: 'Second Page' }).should('be.visible');
    cy.then(() => {
      unsubscribe();
      expect(
        contentIds,
        'content committed after the second page was shown',
      ).not.to.include(firstPageId);
    });
  });
});

describe('Navigation menu', () => {
  context('menu hamburger', () => {
    beforeEach(() => {
      cy.intercept('GET', `/**/*?expand*`).as('content');
      cy.visit('/');
      cy.wait('@content');
    });
    const hambClass =
      'nav.navigation .hamburger-wrapper.mobile.tablet.only button.hamburger';
    it('iphone-xr', () => {
      cy.viewport('iphone-xr');
      cy.get(hambClass).should('be.visible');
      cy.get(hambClass).click();
      cy.get(`${hambClass}.is-active`).should('be.visible');
      cy.get('nav.navigation a.item.active').contains('Home');
      cy.isInViewport(`${hambClass}.is-active`);

      cy.get('body')
        .invoke('css', 'overflow')
        .then((ov) => {
          expect(ov).to.eq('hidden');
        });
      cy.get('nav .ui.pointing.secondary.stackable.menu')
        .invoke('css', 'flex-direction')
        .then((ov) => {
          expect(ov).to.eq('column');
        });
    });

    it('ipad-mini', () => {
      cy.viewport('ipad-mini');
      cy.get(hambClass).should('be.visible');
      cy.get(hambClass).click();
      cy.get(`${hambClass}.is-active`).should('be.visible');
      cy.get('nav.navigation a.item.active').contains('Home');
      cy.isInViewport(`${hambClass}.is-active`);

      cy.get('body')
        .invoke('css', 'overflow')
        .then((ov) => {
          expect(ov).to.eq('hidden');
        });
    });
  });
});
