import 'dotenv/config';

import { defineConfig, devices } from '@playwright/test';

/**
 * See https://playwright.dev/docs/test-configuration.
 */
export default defineConfig({
  testDir: './tests',
  /* Run tests in files in parallel */
  fullyParallel: true,
  /* Fail the build on CI if you accidentally left test.only in the source code. */
  forbidOnly: !!process.env.CI,
  /* Retry on CI only */
  retries: process.env.CI ? 2 : 0,
  /* Opt out of parallel tests on CI. */
  workers: process.env.CI ? 1 : undefined,
  /* Reporter to use. See https://playwright.dev/docs/test-reporters */
  reporter: 'html',
  /* Shared settings for all the projects below. See https://playwright.dev/docs/api/class-testoptions. */
  use: {
    /* Collect trace when retrying the failed test. See https://playwright.dev/docs/trace-viewer */
    trace: 'on-first-retry',
  },

  /* Group Node test suites by folder and isolate browser projects. */
  projects: [
    {
      name: 'api',
      testMatch: '**/api/**/*.spec.ts',
      workers: 1,
      use: {
        trace: 'off',
      },
    },

    {
      name: 'unit',
      testMatch: '**/unit/**/*.spec.ts',
      workers: 1,
      use: {
        trace: 'off',
      },
    },

    {
      name: 'contract',
      testMatch: '**/contract/**/*.spec.ts',
      workers: 1,
      use: {
        trace: 'off',
      },
    },

    {
      name: 'chromium',
      testIgnore: [
        '**/api/**/*.spec.ts',
        '**/unit/**/*.spec.ts',
        '**/contract/**/*.spec.ts',
      ],
      use: { ...devices['Desktop Chrome'] },
    },

    {
      name: 'firefox',
      testIgnore: [
        '**/api/**/*.spec.ts',
        '**/unit/**/*.spec.ts',
        '**/contract/**/*.spec.ts',
      ],
      use: { ...devices['Desktop Firefox'] },
    },

    {
      name: 'webkit',
      testIgnore: [
        '**/api/**/*.spec.ts',
        '**/unit/**/*.spec.ts',
        '**/contract/**/*.spec.ts',
      ],
      use: { ...devices['Desktop Safari'] },
    },

    /* Test against mobile viewports. */
    // {
    //   name: 'Mobile Chrome',
    //   use: { ...devices['Pixel 5'] },
    // },
    // {
    //   name: 'Mobile Safari',
    //   use: { ...devices['iPhone 12'] },
    // },

    /* Test against branded browsers. */
    // {
    //   name: 'Microsoft Edge',
    //   use: { ...devices['Desktop Edge'], channel: 'msedge' },
    // },
    // {
    //   name: 'Google Chrome',
    //   use: { ...devices['Desktop Chrome'], channel: 'chrome' },
    // },
  ],
});
