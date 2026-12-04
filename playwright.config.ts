import { defineConfig, devices } from '@playwright/test';

// Your team's instance address, from the hand-out (README.md, section 2). Listing the tests works without it;
// running them stops in lab.ts with the names of the settings that are missing.
const baseURL = process.env.BASE_URL;

export default defineConfig({
  testDir: './tests',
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
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
});
