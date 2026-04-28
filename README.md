# Amazon Automated Tests — Playwright + JavaScript

Automated end-to-end tests for Amazon.com using **[Playwright](https://playwright.dev)** and **JavaScript**.

| Test | Action |
|------|--------|
| **TC1** | Search for an **iPhone**, open the first result, add it to cart, print price |
| **TC2** | Search for a **Samsung Galaxy S24**, open the first result, add it to cart, print price |

Both tests run **in parallel** by default (2 workers).

---

## Project Structure

```
amazon-playwright-tests/
├── helpers/
│   └── amazonHelpers.js          # Shared page-interaction utilities
├── tests/
│   ├── tc1-iphone.spec.js        # Test Case 1 — iPhone
│   └── tc2-galaxy.spec.js        # Test Case 2 — Galaxy
├── playwright.config.js          # Local config (parallel, Chromium)
├── playwright.lambdatest.config.js  # LambdaTest cloud config
├── .env.example                  # Credential template
├── .gitignore
├── package.json
└── README.md
```

---

## Prerequisites

| Requirement | Version |
|-------------|---------|
| Node.js     | ≥ 18    |
| npm         | ≥ 9     |

---

## Quick Start (Local)

### 1. Clone the repository

```bash
git clone https://github.com/<your-username>/amazon-playwright-tests.git
cd amazon-playwright-tests
```

### 2. Install dependencies

```bash
npm install
```

### 3. Install Playwright browsers

```bash
npx playwright install chromium
```

### 4. Run the tests (parallel by default)

```bash
npm test
```

Both `tc1-iphone.spec.js` and `tc2-galaxy.spec.js` will execute **simultaneously** in two separate Chromium processes.

---

## NPM Scripts

| Command | Description |
|---------|-------------|
| `npm test` | Run TC1 + TC2 in parallel (headless) |
| `npm run test:parallel` | Explicit parallel run with 2 workers |
| `npm run test:headed` | Run with a visible browser window |
| `npm run test:report` | Open the HTML report after a run |
| `npm run test:lambdatest` | Run on LambdaTest cloud (see below) |

---

## Parallel Execution

Parallelism is configured in `playwright.config.js`:

```js
fullyParallel: true,   // each test file runs in its own worker
workers: 2,            // TC1 and TC2 execute simultaneously
```

Each test file gets its own browser context, so they are completely isolated — separate cookies, sessions, and cart state.

---

## Viewing the HTML Report

After any test run:

```bash
npm run test:report
```

Playwright opens an interactive report in your browser showing timings, screenshots on failure, and full console output.

---

## Bonus: Running on LambdaTest Cloud ☁️

LambdaTest lets you run Playwright tests on real browsers and OS combinations in the cloud with video recordings, network logs, and more.

### 1. Create a free LambdaTest account

👉 [https://www.lambdatest.com](https://www.lambdatest.com)

### 2. Get your credentials

Go to **Automation → Access Key** in the LambdaTest dashboard.

### 3. Configure credentials

```bash
cp .env.example .env
```

Edit `.env`:

```
LT_USERNAME=your_lt_username
LT_ACCESS_KEY=your_lt_access_key
```

### 4. Run on LambdaTest

```bash
npm run test:lambdatest
```

**What happens:**
- TC1 runs on **Chrome / Windows 10**
- TC2 runs on **Chrome / macOS Ventura**
- Both run **simultaneously** (parallel workers)
- Video recordings, console logs, and network HAR files are available in the LambdaTest Automation Dashboard

### LambdaTest Dashboard

After the run, visit:  
👉 [https://automation.lambdatest.com](https://automation.lambdatest.com)

You'll see both sessions listed under the build **"Amazon Playwright Tests"** with full video playback.

---

## How the Tests Work

```
goToAmazon(page)
    │
    ▼
searchFor(page, query)         ← fills #twotabsearchtextbox, submits
    │
    ▼
openFirstProduct(page)         ← clicks first real (non-sponsored) result
    │
    ▼
extractPrice(page)             ← tries 4+ price selectors, returns "$xxx.xx"
    │
    ├─► console.log(price)     ← ✅ price printed to console
    │
    ▼
addToCart(page)                ← clicks #add-to-cart-button, waits for confirmation
    │
    ▼
expect(cartCount).toBeGreaterThanOrEqual(1)
```

### Price Extraction Strategy

Amazon uses several different price selectors depending on product type (new, deal, subscribe-and-save, etc.). The helper tries them in priority order:

1. `#corePrice_feature_div .a-offscreen`
2. `#dealPriceDisplay .a-offscreen`
3. `.a-price .a-offscreen`
4. `#centralExpansionWidget .a-offscreen`
5. Fallback: whole + fraction parts

---

## Notes on Amazon Bot Detection

Amazon occasionally challenges automated browsers with CAPTCHAs or redirects. If tests fail intermittently:

- Run with `--headed` to observe what Amazon shows
- Add a short `page.waitForTimeout(2000)` after navigation if needed
- On CI, consider using a residential proxy or the LambdaTest cloud (better IP reputation)

---

## Tech Stack

- **[Playwright](https://playwright.dev)** — browser automation
- **JavaScript (Node.js)** — test language
- **[LambdaTest](https://lambdatest.com)** — cloud test execution (optional)

---

## License

MIT
