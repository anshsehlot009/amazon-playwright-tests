// tests/tc2-galaxy.spec.js
// ─────────────────────────────────────────────────────────────────────────────
// Test Case 2 — Search for a Samsung Galaxy device on Amazon, add it to the
// cart, and print the device price to the console.
// ─────────────────────────────────────────────────────────────────────────────

const { test, expect } = require("@playwright/test");
const {
  goToAmazon,
  searchFor,
  openFirstProduct,
  extractPrice,
  addToCart,
} = require("../helpers/amazonHelpers");

test.describe("TC2 — Samsung Galaxy Search & Add to Cart", () => {
  test.setTimeout(120_000);

  test("Search 'Samsung Galaxy', add first result to cart, and print the price", async ({
    page,
  }) => {
    // ── Step 1: Navigate to Amazon ───────────────────────────────────────────
    console.log("\n[TC2] Navigating to Amazon.com …");
    await goToAmazon(page);

    // ── Step 2: Search for Samsung Galaxy ───────────────────────────────────
    const SEARCH_QUERY = "Samsung Galaxy S24";
    console.log(`[TC2] Searching for "${SEARCH_QUERY}" …`);
    await searchFor(page, SEARCH_QUERY);

    await expect(page).toHaveURL(/s\?k=/, { timeout: 15_000 });
    console.log("[TC2] Search results page loaded.");

    // ── Step 3: Open the first product ──────────────────────────────────────
    console.log("[TC2] Opening the first product listing …");
    await openFirstProduct(page);

    const productTitle = await page
      .locator("#productTitle")
      .textContent({ timeout: 10_000 })
      .catch(() => "Unknown product");
    console.log(`[TC2] Product: ${productTitle.trim()}`);

    // ── Step 4: Extract and print the price ─────────────────────────────────
    const price = await extractPrice(page);
    console.log("╔══════════════════════════════════════════╗");
    console.log(`║  [TC2] Samsung Galaxy Price: ${price.padEnd(11)} ║`);
    console.log("╚══════════════════════════════════════════╝");

    expect(price).not.toBe("Price not found");

    // ── Step 5: Add to Cart ──────────────────────────────────────────────────
    console.log("[TC2] Adding product to cart …");
    await addToCart(page);
    console.log("[TC2] ✅ Product successfully added to cart!");

    const cartCount = await page
      .locator("#nav-cart-count")
      .textContent({ timeout: 10_000 })
      .catch(() => "0");
    console.log(`[TC2] Cart item count: ${cartCount.trim()}`);
    expect(parseInt(cartCount.trim())).toBeGreaterThanOrEqual(1);
  });
});
