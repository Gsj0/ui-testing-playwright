// @ts-check
const { test, expect } = require('@playwright/test');
const { login, inventoryPrices } = require('./helpers');

test.beforeEach(async ({ page }) => {
  await login(page, 'standard_user');
  await expect(page.locator('[data-test="inventory-item"]').first()).toBeVisible();
});

test.describe('Catalogue and sorting', () => {
  test('shows the six products, each with a name, a price and an image', async ({ page }) => {
    const items = page.locator('[data-test="inventory-item"]');
    await expect(items).toHaveCount(6);
    for (const item of await items.all()) {
      await expect(item.locator('[data-test="inventory-item-name"]')).not.toBeEmpty();
      await expect(item.locator('[data-test="inventory-item-price"]')).toHaveText(/^\$\d+\.\d{2}$/);
      const img = item.locator('img.inventory_item_img');
      await expect(img).toHaveAttribute('src', /\.(jpg|png|webp)$/);
    }
  });

  test('default order is name A to Z', async ({ page }) => {
    const names = await page.locator('[data-test="inventory-item-name"]').allInnerTexts();
    const sorted = [...names].sort((a, b) => a.localeCompare(b));
    expect(names).toEqual(sorted);
  });

  test('sort by price low to high really reorders by value, not by the label', async ({ page }) => {
    await page.locator('[data-test="product-sort-container"]').selectOption('lohi');
    const prices = await inventoryPrices(page);
    expect(prices.length).toBe(6);
    for (let i = 1; i < prices.length; i++) {
      expect(prices[i], `price at index ${i} should be >= the one before it`).toBeGreaterThanOrEqual(prices[i - 1]);
    }
  });

  test('sort by price high to low is the reverse order', async ({ page }) => {
    await page.locator('[data-test="product-sort-container"]').selectOption('hilo');
    const prices = await inventoryPrices(page);
    for (let i = 1; i < prices.length; i++) {
      expect(prices[i]).toBeLessThanOrEqual(prices[i - 1]);
    }
  });

  test('sort by name Z to A is the reverse alphabetical order', async ({ page }) => {
    await page.locator('[data-test="product-sort-container"]').selectOption('za');
    const names = await page.locator('[data-test="inventory-item-name"]').allInnerTexts();
    const sorted = [...names].sort((a, b) => b.localeCompare(a));
    expect(names).toEqual(sorted);
  });

  test('cart badge is absent until something is added', async ({ page }) => {
    await expect(page.locator('[data-test="shopping-cart-badge"]')).toHaveCount(0);
  });
});
