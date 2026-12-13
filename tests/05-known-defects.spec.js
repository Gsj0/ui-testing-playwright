// @ts-check
const { test, expect } = require('@playwright/test');
const { login, inventoryPrices } = require('./helpers');

/**
 * These tests encode defects found in the manual session recorded in
 * https://github.com/Gsj0/manual-testing-portfolio. They are marked with
 * test.fail(): the suite stays green while the defect is open, and if the
 * defect is ever fixed Playwright reports "expected to fail, but passed",
 * which is the signal to promote the test to a normal assertion.
 */

test('BUG-005: problem_user sort by price low to high does not reorder the grid', async ({ page }) => {
  test.fail();
  await login(page, 'problem_user');
  await expect(page.locator('[data-test="inventory-item"]').first()).toBeVisible();
  await page.locator('[data-test="product-sort-container"]').selectOption('lohi');
  await page.waitForTimeout(500);

  const prices = await inventoryPrices(page);
  for (let i = 1; i < prices.length; i++) {
    expect(prices[i], 'grid should be sorted ascending by price').toBeGreaterThanOrEqual(prices[i - 1]);
  }
});

test('BUG-006: visual_user catalogue price differs from the price charged in the cart', async ({ page }) => {
  test.fail();
  await login(page, 'visual_user');
  await expect(page.locator('[data-test="inventory-item"]').first()).toBeVisible();
  const backpackCatalogue = await page
    .locator('[data-test="inventory-item"]')
    .filter({ hasText: 'Sauce Labs Backpack' })
    .locator('[data-test="inventory-item-price"]')
    .innerText();

  await page.locator('[data-test="add-to-cart-sauce-labs-backpack"]').click();
  await page.locator('[data-test="shopping-cart-link"]').click();
  await expect(page.locator('.cart_item')).toHaveCount(1);
  const backpackInCart = await page.locator('[data-test="inventory-item-price"]').innerText();

  expect(backpackInCart).toBe(backpackCatalogue);
});

test('BUG-008: an empty cart can be taken through checkout and ordered', async ({ page }) => {
  test.fail();
  await login(page, 'standard_user');
  await expect(page.locator('[data-test="inventory-item"]').first()).toBeVisible();

  // Deep-link straight to the checkout form with nothing in the cart.
  // A store should refuse this; Swag Labs renders the form and accepts it.
  await page.goto('/checkout-step-one.html');
  await page.locator('[data-test="firstName"]').fill('Usif');
  await page.locator('[data-test="lastName"]').fill('Zac');
  await page.locator('[data-test="postalCode"]').fill('12511');
  await page.locator('[data-test="continue"]').click();
  await page.locator('[data-test="finish"]').click();

  // The order must not be placed. It is.
  await expect(page).not.toHaveURL(/checkout-complete\.html$/);
});
