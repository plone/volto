import { defineConfig, devices } from '@playwright/test';

const isCI = !!process.env.CI || !!process.env.GITHUB_ACTIONS;

// Each project needs its own backend and frontend fixture, so run one project
// at a time. The Makefile has the targets that start each pair of servers.
const suite = (name: string, testDir: string) => ({
  name,
  testDir: `acceptance/tests/${testDir}`,
  outputDir: `acceptance/results/${name}`,
});

export default defineConfig({
  testMatch: '**/*.test.ts',
  // All tests share one backend, and each test resets its database.
  fullyParallel: false,
  workers: 1,
  forbidOnly: isCI,
  retries: isCI ? 2 : 0,
  timeout: 30_000,
  expect: { timeout: 10_000 },
  use: {
    ...devices['Desktop Chrome'],
    // Set it to use an installed browser, such as `chrome`, instead of the one
    // that `playwright install` downloads.
    channel: process.env.PLAYWRIGHT_CHANNEL || undefined,
    baseURL: process.env.FRONTEND_URL || 'http://localhost:3000',
    viewport: { width: 1440, height: 1000 },
    trace: 'retain-on-failure',
  },
  projects: [
    suite('core', 'core'),
    suite('coresandbox', 'coresandbox'),
    suite('multilingual', 'multilingual'),
    suite('working-copy', 'working-copy'),
  ],
});
