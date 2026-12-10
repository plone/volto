// Back and Forward return to the scroll position the page had, also when the
// page has a listing that loads its items after the page renders. A new
// navigation still opens the page at the top.
describe('Scroll restoration', () => {
  const ITEMS = 20;

  const expectScrollY = (expected, label) =>
    cy.window().should((win) => {
      expect(
        Math.abs(win.scrollY - expected),
        `${label}: scrolled ${win.scrollY}, expected ${expected}`,
      ).to.be.at.most(1);
    });

  // After the server render, the listing fetches its results twice more
  // while the page hydrates, and empties meanwhile. Scrolling before that
  // ends would lose the position: wait for both requests.
  const visitListing = () => {
    cy.intercept('POST', '**/scroll-listing/@querystring-search').as('listing');
    cy.visit('/scroll-listing');
    cy.wait(['@listing', '@listing']);
    cy.get('.block.listing .listing-item').should('have.length', ITEMS);
  };

  beforeEach(() => {
    cy.autologin();
    cy.createContent({
      contentType: 'Document',
      contentId: 'scroll-listing',
      contentTitle: 'Scroll listing',
      bodyModifier(body) {
        body.blocks = {
          title: { '@type': 'title' },
          listing: {
            '@type': 'listing',
            variation: 'summary',
            querystring: {
              query: [
                {
                  i: 'path',
                  o: 'plone.app.querystring.operation.string.relativePath',
                  v: '.::1',
                },
              ],
              sort_on: 'sortable_title',
              sort_order: 'ascending',
              b_size: ITEMS,
            },
          },
        };
        body.blocks_layout = { items: ['title', 'listing'] };
        return body;
      },
    });
    for (let i = 1; i <= ITEMS; i++) {
      const number = String(i).padStart(2, '0');
      cy.createContent({
        contentType: 'Document',
        contentId: `item-${number}`,
        contentTitle: `Item ${number}`,
        contentDescription: `The description of item ${number}.`,
        path: 'scroll-listing',
      });
    }
  });

  it('Back and Forward restore the position, links open at the top', () => {
    visitListing();

    cy.get('.block.listing a[href$="/scroll-listing/item-18"]')
      .first()
      .scrollIntoView();
    cy.window()
      .its('scrollY')
      .should('be.greaterThan', 500)
      .then((listingPosition) => {
        // A client-side navigation, as following the link does.
        cy.navigate('/scroll-listing/item-18');
        cy.url().should('match', /\/scroll-listing\/item-18$/);
        expectScrollY(0, 'new page');

        // Back renders the page before its listing has loaded its items
        // again.
        cy.go('back');
        cy.url().should('match', /\/scroll-listing$/);
        cy.get('.block.listing .listing-item').should('have.length', ITEMS);
        expectScrollY(listingPosition, 'Back');

        cy.go('forward');
        cy.url().should('match', /\/scroll-listing\/item-18$/);
        expectScrollY(0, 'Forward');
      });
  });

  it('a reload keeps the position', () => {
    visitListing();

    cy.get('.block.listing a[href$="/scroll-listing/item-15"]')
      .first()
      .scrollIntoView();
    cy.window()
      .its('scrollY')
      .should('be.greaterThan', 500)
      .then((position) => {
        cy.reload();
        cy.wait('@listing');
        cy.get('.block.listing .listing-item').should('have.length', ITEMS);
        expectScrollY(position, 'reload');
      });
  });
});
