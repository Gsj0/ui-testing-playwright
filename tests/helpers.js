const { expect } = require('@playwright/test');

const PASSWORD = 'secret_sauce';

/** Log in through the real form, the way a user would. */
async function login(page, username = 'standard_user') {
  await page.goto('/');
  await page.locator('[data-test="username"]').fill(username);
  await page.locator('[data-test="password"]').fill(PASSWORD);
  await page.locator('[data-test="login-button"]').click();
}

/** Read every price on the inventory page as a number. */
async function inventoryPrices(page) {
  const texts = await page.locator('[data-test="inventory-item-price"]').allInnerTexts();
  return texts.map((t) => Number(t.replace('$', '')));
}

/** Add the named products (by data-test slug) to the cart. */
async function addToCart(page, slugs) {
  for (const slug of slugs) {
    await page.locator(`[data-test="add-to-cart-${slug}"]`).click();
  }
}

module.exports = { PASSWORD, login, inventoryPrices, addToCart, expect };
