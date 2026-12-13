// @ts-check
const { test, expect } = require('@playwright/test');
const { login, inventoryPrices } = require('./helpers');

async function reachCheckoutForm(page) {
  await login(page, 'standard_user');
  await expect(page.locator('[data-test="inventory-item"]').first()).toBeVisible();
  await page.locator('[data-test="add-to-cart-sauce-labs-backpack"]').click();
  await page.locator('[data-test="add-to-cart-sauce-labs-bike-light"]').click();
  await page.locator('[data-test="shopping-cart-link"]').click();
  await expect(page).toHaveURL(/\/cart\.html$/);
  await page.locator('[data-test="checkout"]').click();
  await expect(page).toHaveURL(/checkout-step-one\.html$/);
}

test.describe('Checkout', () => {
  test('an empty form is rejected and the first missing field is named', async ({ page }) => {
    await reachCheckoutForm(page);
    await page.locator('[data-test="continue"]').click();
    await expect(page.locator('[data-test="error"]')).toHaveText('Error: First Name is required');
    await expect(page).toHaveURL(/checkout-step-one\.html$/);
  });

  test('a missing last name is rejected', async ({ page }) => {
    await reachCheckoutForm(page);
    await page.locator('[data-test="firstName"]').fill('Usif');
    await page.locator('[data-test="postalCode"]').fill('12511');
    await page.locator('[data-test="continue"]').click();
    await expect(page.locator('[data-test="error"]')).toHaveText('Error: Last Name is required');
  });

  test('a missing postal code is rejected', async ({ page }) => {
    await reachCheckoutForm(page);
    await page.locator('[data-test="firstName"]').fill('Usif');
    await page.locator('[data-test="lastName"]').fill('Zac');
    await page.locator('[data-test="continue"]').click();
    await expect(page.locator('[data-test="error"]')).toHaveText('Error: Postal Code is required');
  });

  test('order summary totals add up to the item prices', async ({ page }) => {
    await reachCheckoutForm(page);
    await page.locator('[data-test="firstName"]').fill('Usif');
    await page.locator('[data-test="lastName"]').fill('Zac');
    await page.locator('[data-test="postalCode"]').fill('12511');
    await page.locator('[data-test="continue"]').click();
    await expect(page).toHaveURL(/checkout-step-two\.html$/);

    const prices = await inventoryPrices(page);
    const itemSum = prices.reduce((a, b) => a + b, 0);
    const money = (s) => Number(s.replace(/[^0-9.]/g, ''));

    const subtotal = money(await page.locator('[data-test="subtotal-label"]').innerText());
    const tax = money(await page.locator('[data-test="tax-label"]').innerText());
    const total = money(await page.locator('[data-test="total-label"]').innerText());

    expect(subtotal).toBeCloseTo(itemSum, 2);
    expect(tax).toBeCloseTo(Math.round(subtotal * 0.08 * 100) / 100, 2);
    expect(total).toBeCloseTo(subtotal + tax, 2);
  });

  test('a complete order reaches the confirmation page and empties the cart', async ({ page }) => {
    await reachCheckoutForm(page);
    await page.locator('[data-test="firstName"]').fill('Usif');
    await page.locator('[data-test="lastName"]').fill('Zac');
    await page.locator('[data-test="postalCode"]').fill('12511');
    await page.locator('[data-test="continue"]').click();
    await expect(page).toHaveURL(/checkout-step-two\.html$/);
    await page.locator('[data-test="finish"]').click();

    await expect(page).toHaveURL(/checkout-complete\.html$/);
    await expect(page.locator('[data-test="complete-header"]')).toHaveText('Thank you for your order!');
    await expect(page.locator('[data-test="shopping-cart-badge"]')).toHaveCount(0);
  });
});
