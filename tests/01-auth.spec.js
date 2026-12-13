// @ts-check
const { test, expect } = require('@playwright/test');
const { login, PASSWORD } = require('./helpers');

test.describe('Login and access control', () => {
  test('standard user signs in and lands on the inventory page', async ({ page }) => {
    await login(page, 'standard_user');
    await expect(page).toHaveURL(/\/inventory\.html$/);
    await expect(page.locator('[data-test="inventory-list"]')).toBeVisible();
  });

  test('locked out user is refused and stays on the login page', async ({ page }) => {
    await login(page, 'locked_out_user');
    await expect(page.locator('[data-test="error"]')).toHaveText(
      'Epic sadface: Sorry, this user has been locked out.'
    );
    await expect(page).toHaveURL('https://www.saucedemo.com/');
  });

  test('wrong password is refused with a message that does not say which field was wrong', async ({ page }) => {
    await page.goto('/');
    await page.locator('[data-test="username"]').fill('standard_user');
    await page.locator('[data-test="password"]').fill('not-the-password');
    await page.locator('[data-test="login-button"]').click();
    await expect(page.locator('[data-test="error"]')).toHaveText(
      'Epic sadface: Username and password do not match any user in this service'
    );
  });

  test('empty credentials are rejected', async ({ page }) => {
    await page.goto('/');
    await page.locator('[data-test="login-button"]').click();
    await expect(page.locator('[data-test="error"]')).toContainText('Username is required');
  });

  test('inventory cannot be reached without a session', async ({ page }) => {
    await page.goto('/inventory.html');
    await expect(page.locator('[data-test="error"]')).toContainText(
      'You can only access'
    );
    await expect(page).not.toHaveURL(/inventory\.html$/);
  });

  test('logging out ends the session', async ({ page }) => {
    await login(page, 'standard_user');
    await page.locator('#react-burger-menu-btn').click();
    await page.locator('#logout_sidebar_link').click();
    await expect(page).toHaveURL('https://www.saucedemo.com/');
    await page.goto('/inventory.html');
    await expect(page.locator('[data-test="login-button"]')).toBeVisible();
  });
});
