// tests/tc1-iphone.spec.js
// Test Case 1 — Search for an iPhone on Amazon, add it to the cart, and
// print the device price to the console.


const { test, expect } = require("@playwright/test");
const {
  goToAmazon,
  searchFor,
  openFirstProduct,
  extractPrice,
  addToCart,
} = require("../helpers/amazonHelpers");

test.describe("TC1 — iPhone Search & Add to Cart", () => {
  // Increase timeout for Amazon's slower pages
  test.setTimeout(120_000);

  test("Search 'iPhone', add first result to cart, and print the price", async ({
    page,
  }) => {
    //  Navigate to Amazon
    console.log("\n[TC1] Navigating to Amazon.com …");
    await goToAmazon(page);

    //  Search for iPhone
    const SEARCH_QUERY = "iPhone";
    console.log(`[TC1] Searching for "${SEARCH_QUERY}" …`);
    await searchFor(page, SEARCH_QUERY);

    // Verify we landed on a results page
    await expect(page).toHaveURL(/s\?k=/, { timeout: 15_000 });
    console.log("[TC1] Search results page loaded.");

    //  Open the first product 
    console.log("[TC1] Opening the first product listing …");
    await openFirstProduct(page);

    // Capture product title for context
    const productTitle = await page
      .locator("#productTitle")
      .textContent({ timeout: 10_000 })
      .catch(() => "Unknown product");
    console.log(`[TC1] Product: ${productTitle.trim()}`);

    // Extract and print the price 
    const price = await extractPrice(page);
    
    console.log(`║  [TC1] iPhone Price: ${price.padEnd(15)} ║`);
    

    expect(price).not.toBe("Price not found");

    // Add to Cart
    console.log("[TC1] Adding product to cart …");
    await addToCart(page);
    console.log("[TC1]  Product successfully added to cart!");

    
    // Cart icon count should be ≥ 1
    const cartCount = await page
      .locator("#nav-cart-count")
      .textContent({ timeout: 10_000 })
      .catch(() => "0");
    console.log(`[TC1] Cart item count: ${cartCount.trim()}`);
    expect(parseInt(cartCount.trim())).toBeGreaterThanOrEqual(1);
  });
});
