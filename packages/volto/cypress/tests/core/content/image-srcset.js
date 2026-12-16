// The Image component adds the original image to the `srcset` only when the
// site defines more scales than the image has: that is, when the image was
// uploaded smaller than the largest scales. It reads the site's scales from the
// `@site` endpoint's `plone.allowed_sizes`, so these tests run against the
// real backend response.
//
// The images are shown through a listing, so the Image component gets the
// catalog's `image_scales`. Those list only the scales smaller than the image,
// while the image's own page lists every scale, capped at the image's width.

// The widths, in pixels, of the candidates in the `srcset` of `img`.
const getSrcsetWidths = ($img) =>
  $img
    .attr('srcset')
    .split(',')
    .map((candidate) => parseInt(candidate.trim().split(/\s+/)[1], 10));

const createImage = ({ contentId, fixture, type }) =>
  cy.readFile(`cypress/fixtures/${fixture}`, 'base64').then((data) =>
    cy.createContent({
      contentType: 'Image',
      contentId,
      contentTitle: contentId,
      path: 'my-page',
      bodyModifier: (body) => ({
        ...body,
        image: {
          data,
          encoding: 'base64',
          filename: fixture,
          'content-type': type,
        },
      }),
    }),
  );

describe('Image srcset', () => {
  beforeEach(() => {
    cy.intercept('GET', `/**/*?expand*`).as('content');
    cy.intercept('POST', '/**/@querystring-search').as('listing');
    cy.autologin();
    // A page that lists its images in the summary variation.
    cy.createContent({
      contentType: 'Document',
      contentId: 'my-page',
      contentTitle: 'My Page',
      bodyModifier: (body) => ({
        ...body,
        blocks: {
          listing: {
            '@type': 'listing',
            variation: 'summary',
            querystring: {
              query: [
                {
                  i: 'portal_type',
                  o: 'plone.app.querystring.operation.selection.any',
                  v: ['Image'],
                },
                // Only the images inside the page.
                {
                  i: 'path',
                  o: 'plone.app.querystring.operation.string.relativePath',
                  v: '.',
                },
              ],
              sort_on: 'getId',
              sort_order: 'ascending',
            },
          },
        },
        blocks_layout: { items: ['listing'] },
      }),
    });
  });

  it('includes the original image when the image is smaller than the largest scales', () => {
    // halfdome2022.jpg is 1182px wide, so it has no scale of 1200px and up.
    createImage({
      contentId: 'small-image',
      fixture: 'halfdome2022.jpg',
      type: 'image/jpeg',
    });

    cy.visit('/my-page');
    cy.wait('@content');
    cy.wait('@listing');

    cy.get('.listing-item a[href$="/small-image"] img')
      .should('have.attr', 'srcset')
      .and('contain', '/small-image/@@images/image-');
    cy.get('.listing-item a[href$="/small-image"] img').should(($img) => {
      const widths = getSrcsetWidths($img);
      // The original is the widest candidate, at its own width.
      expect(widths).to.include(1182);
      expect(Math.max(...widths)).to.equal(1182);
    });
  });

  it('leaves the original image out when the image has all the scales', () => {
    // wide-image.png is 4096px wide, wider than every scale, so it has them
    // all, and the largest scale is enough for any screen.
    createImage({
      contentId: 'wide-image',
      fixture: 'wide-image.png',
      type: 'image/png',
    });

    cy.visit('/my-page');
    cy.wait('@content');
    cy.wait('@listing');

    cy.get('.listing-item a[href$="/wide-image"] img')
      .should('have.attr', 'srcset')
      .and('contain', '/wide-image/@@images/image-');
    cy.get('.listing-item a[href$="/wide-image"] img').should(($img) => {
      const widths = getSrcsetWidths($img);
      expect(widths).not.to.include(4096);
      expect(Math.max(...widths)).to.be.lessThan(4096);
    });
  });
});
