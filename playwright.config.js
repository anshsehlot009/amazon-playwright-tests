// @ts-check
const { defineConfig, devices } = require("@playwright/test");

/**
 * Main Playwright configuration.
 * Tests run in parallel by default (one worker per test file).
 * @see https://playwright.dev/docs/test-configuration
 */
module.exports = defineConfig({
  testDir: "./tests",

  /* Maximum time one test can run */
  timeout: 90_000,

  /* Expect timeout for assertions */
  expect: { timeout: 15_000 },

  /* Run all test files in parallel */
  fullyParallel: true,

  /* Number of parallel workers — 2 ensures TC1 and TC2 run simultaneously */
  workers: 2,

  /* Fail the build on CI if you accidentally left test.only in source code */
  forbidOnly: !!process.env.CI,

  /* Retry on CI only */
  retries: process.env.CI ? 1 : 0,

  /* Reporter: list in terminal + HTML report */
  reporter: [["list"], ["html", { outputFolder: "playwright-report", open: "never" }]],

  use: {
    /* Base URL — not used for Amazon since we navigate directly */
    baseURL: "https://www.amazon.com",

    /* Collect trace on first retry */
    trace: "on-first-retry",

    /* Screenshot on failure */
    screenshot: "only-on-failure",

    /* Realistic viewport */
    viewport: { width: 1280, height: 800 },

    /* Always-on user-agent to reduce bot-detection friction */
    userAgent:
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",

    /* Extra HTTP headers */
    extraHTTPHeaders: {
      "Accept-Language": "en-US,en;q=0.9",
    },
  },

  /* Run tests in Chromium only for local runs (fast & stable) */
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
});
