require("dotenv").config();
const { defineConfig } = require("@playwright/test");



const LT_USERNAME = process.env.LT_USERNAME;
const LT_ACCESS_KEY = process.env.LT_ACCESS_KEY;

if (!LT_USERNAME || !LT_ACCESS_KEY) {
  throw new Error(
    "LambdaTest credentials missing. Set LT_USERNAME and LT_ACCESS_KEY in your .env file."
  );
}

/** Build the LambdaTest WebSocket CDP endpoint URL */
function ltEndpoint(capabilities) {
  const encoded = encodeURIComponent(JSON.stringify(capabilities));
  return `wss://cdp.lambdatest.com/playwright?capabilities=${encoded}`;
}

module.exports = defineConfig({
  testDir: "./tests",
  timeout: 120_000,
  expect: { timeout: 20_000 },

  /* Parallel execution — 2 workers = TC1 and TC2 run simultaneously on LT cloud */
  fullyParallel: true,
  workers: 2,

  retries: 1,

  reporter: [
    ["list"],
    ["html", { outputFolder: "playwright-report-lt", open: "never" }],
  ],

  projects: [
    /* ── Test Case 1: iPhone search ── runs on Chrome/Windows */
    {
      name: "lt-chrome-windows",
      use: {
        connectOptions: {
          wsEndpoint: ltEndpoint({
            browserName: "Chrome",
            browserVersion: "latest",
            "LT:Options": {
              platform: "Windows 10",
              build: "Amazon Playwright Tests",
              name: "TC1 — iPhone Search",
              user: LT_USERNAME,
              accessKey: LT_ACCESS_KEY,
              network: true,
              video: true,
              console: true,
              tunnel: false,
            },
          }),
        },
        /* Override viewport for LT session */
        viewport: { width: 1280, height: 800 },
        userAgent:
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
      },
      /* Only run TC1 on this project */
      testMatch: "**/tc1-iphone.spec.js",
    },

    /* ── Test Case 2: Galaxy search ── runs on Chrome/macOS */
    {
      name: "lt-chrome-mac",
      use: {
        connectOptions: {
          wsEndpoint: ltEndpoint({
            browserName: "Chrome",
            browserVersion: "latest",
            "LT:Options": {
              platform: "MacOS Ventura",
              build: "Amazon Playwright Tests",
              name: "TC2 — Galaxy Search",
              user: LT_USERNAME,
              accessKey: LT_ACCESS_KEY,
              network: true,
              video: true,
              console: true,
              tunnel: false,
            },
          }),
        },
        viewport: { width: 1280, height: 800 },
        userAgent:
          "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
      },
      /* Only run TC2 on this project */
      testMatch: "**/tc2-galaxy.spec.js",
    },
  ],
});
