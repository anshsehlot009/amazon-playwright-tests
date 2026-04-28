// helpers/amazonHelpers.js
// ─────────────────────────────────────────────────────────────────────────────
// Reusable utilities for interacting with Amazon.com in Playwright tests.
// ─────────────────────────────────────────────────────────────────────────────

const { expect } = require("@playwright/test");

// ── Selectors ────────────────────────────────────────────────────────────────

const SELECTORS = {
  searchBox: "#twotabsearchtextbox",
  searchButton: "#nav-search-submit-button",

  // Dismiss the sign-in nag / location pop-ups that occasionally appear
  dismissPopup: 'button[data-action="a-popover-close"], #nav-returningcustomer',

  // First "real" product result (not sponsored header rows)
  firstProduct:
    '[data-component-type="s-search-result"] h2 a.a-link-normal:first-of-type',

  // Price selectors — Amazon uses different ones depending on product type
  priceWhole: ".a-price .a-price-whole",
  priceFraction: ".a-price .a-price-fraction",
  priceOffscreen: ".a-price .a-offscreen", // screen-reader price — most reliable
  corePriceBlock: "#corePrice_feature_div .a-offscreen",
  dealPrice: "#dealPriceDisplay .a-offscreen",
  centralPrice: "#centralExpansionWidget .a-offscreen",

  // Add to Cart
  addToCartButton: "#add-to-cart-button",
  buyNowButton: "#buy-now-button",

  // Cart confirmation
  cartSuccessHeading: "#NATC_SMART_WAGON_CONF_MSG_SUCCESS, #sw-atc-confirmation, #attachDisplayAddBaseAlert",
  cartCount: "#nav-cart-count",
};


/**
 * Navigate to Amazon.com, accepting cookies / dismissing pop-ups if needed.
 * @param {import('@playwright/test').Page} page
 */
async function goToAmazon(page) {
  await page.goto("https://www.amazon.com", { waitUntil: "domcontentloaded" });

  // Dismiss cookie banners or sign-in pop-ups (best effort)
  await page
    .locator('input[data-action="a-popover-close"]')
    .click({ timeout: 3_000 })
    .catch(() => {});

  // Wait for the search box to be ready
  await page.waitForSelector(SELECTORS.searchBox, { timeout: 20_000 });
}

/**
 * Type a search query and submit.
 * @param {import('@playwright/test').Page} page
 * @param {string} query
 */
async function searchFor(page, query) {
  const searchBox = page.locator(SELECTORS.searchBox);
  await searchBox.click();
  await searchBox.fill(query);
  await page.locator(SELECTORS.searchButton).click();
  await page.waitForLoadState("domcontentloaded");
}

/**
 * Click the first product listing on the search results page.
 * @param {import('@playwright/test').Page} page
 */
async function openFirstProduct(page) {
  // Scroll a bit to load lazy images / sponsored labels
  await page.mouse.wheel(0, 300);

  const firstLink = page.locator(SELECTORS.firstProduct).first();
  await firstLink.waitFor({ timeout: 20_000 });
  await firstLink.click();
  await page.waitForLoadState("domcontentloaded");
}

/**
 * Extract the product price from a product detail page.
 * Tries multiple selectors in priority order; returns the first match.
 * @param {import('@playwright/test').Page} page
 * @returns {Promise<string>}  
 */
async function extractPrice(page) {
  const prioritySelectors = [
    SELECTORS.corePriceBlock,
    SELECTORS.dealPrice,
    SELECTORS.priceOffscreen,
    SELECTORS.centralPrice,
  ];

  for (const sel of prioritySelectors) {
    try {
      const el = page.locator(sel).first();
      const visible = await el.isVisible({ timeout: 3_000 }).catch(() => false);
      if (visible) {
        const text = (await el.textContent()).trim();
        if (text) return text;
      }
      // Also try innerText for hidden elements (aria-hidden)
      const count = await el.count();
      if (count > 0) {
        const text = (await el.evaluate((e) => e.textContent)).trim();
        if (text) return text;
      }
    } catch {
      // Try next selector
    }
  }

  // Fallback: build price from whole + fraction
  try {
    const whole = await page
      .locator(SELECTORS.priceWhole)
      .first()
      .textContent({ timeout: 3_000 });
    const fraction = await page
      .locator(SELECTORS.priceFraction)
      .first()
      .textContent({ timeout: 3_000 });
    if (whole) return `$${whole.trim()}.${(fraction || "00").trim()}`;
  } catch {
    // Ignore
  }

  return "Price not found";
}

/**
 * Add the current product to the cart and wait for confirmation.
 * @param {import('@playwright/test').Page} page
 */
async function addToCart(page) {
  const addBtn = page.locator(SELECTORS.addToCartButton);

  // Some listings open a variant-selection modal before allowing add-to-cart
  await addBtn.waitFor({ state: "visible", timeout: 15_000 });
  await addBtn.click();

  // Wait for either a success banner or the cart count to increment
  await Promise.race([
    page
      .locator(SELECTORS.cartSuccessHeading)
      .waitFor({ state: "visible", timeout: 15_000 }),
    page.waitForURL(/cart/, { timeout: 15_000 }),
  ]).catch(async () => {
    // Last resort: check cart count changed
    const count = await page
      .locator(SELECTORS.cartCount)
      .textContent({ timeout: 5_000 })
      .catch(() => "0");
    if (parseInt(count) < 1) throw new Error("Add-to-cart did not succeed");
  });
}

module.exports = { goToAmazon, searchFor, openFirstProduct, extractPrice, addToCart, SELECTORS };
