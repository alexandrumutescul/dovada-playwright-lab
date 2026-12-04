import { defineConfig, devices } from '@playwright/test';
import { defineBddConfig } from 'playwright-bdd';
import { loadEnvFile } from './tests/support/environment.js';

// Your settings come from .env or the environment (README.md, section 2). Listing the tests works without them;
// running them stops with the names of the settings that are missing.
loadEnvFile();
const baseURL = process.env.BASE_URL;

// bddgen turns the feature files and the step definitions into Playwright tests, in .features-gen/.
const testDir = defineBddConfig({
  features: 'tests/features/**/*.feature',
  steps: ['tests/fixtures/fixtures.ts', 'tests/steps/**/*.ts'],
});

export default defineConfig({
  testDir,
  fullyParallel: false,
  workers: 1,
  retries: 0,
  forbidOnly: Boolean(process.env.CI),
  timeout: 90_000,
  expect: { timeout: 10_000 },
  outputDir: './test-results',
  reporter: [['list'], ['html', { outputFolder: 'playwright-report', open: 'never' }]],
  use: {
    ...(baseURL === undefined ? {} : { baseURL }),
    actionTimeout: 10_000,
    navigationTimeout: 15_000,
    locale: 'ro-RO',
    timezoneId: 'Europe/Bucharest',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    {
      // Signs in once and saves the session for the scenarios that follow (tests/support/session.ts).
      name: 'setup',
      testDir: './tests/setup',
      testMatch: /auth\.setup\.ts/,
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
      dependencies: ['setup'],
    },
  ],
});
