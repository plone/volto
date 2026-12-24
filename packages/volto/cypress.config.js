const { defineConfig } = require('cypress');

module.exports = defineConfig({
  viewportWidth: 1280,
  chromeWebSecurity: false,
  projectId: 'hvviu4',
  video: true, // To remove when Test Replay is available in cypress.io
  e2e: {
    // The same host as in `playwright.config.ts`. The API proxy of Volto keeps the
    // host of its first request, so tests that share a server must share the host.
    baseUrl: 'http://localhost:3000',
    excludeSpecPattern: ['*~'],
    specPattern: 'cypress/tests/**/*.{js,jsx,ts,tsx}',
  },
  experimentalMemoryManagement: true,
});
