const { test, expect } = require('@playwright/test');
const { LoginPage, } = require('../pages/LoginPage');
const { DashboardPage } = require('../pages/DashboardPage');

const VALID_USERNAME = 'Admin';
const VALID_PASSWORD = 'admin123';

test.describe('OrangeHRM Login and Logout Tests', (page) => {

  let loginPage;
  let dashboardPage;



  test.beforeEach(async ({ page }) => {

    const loginPage = new LoginPage(page);
    const dashboardPage = new DashboardPage(page);

    await loginPage.navigateToLoginPage();
  });

  test('Verify Admin Login with Valid Credentials', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const dashboardPage = new DashboardPage(page);
    await loginPage.login(
      VALID_USERNAME,
      VALID_PASSWORD
    );

    await dashboardPage.verifyDashboardLoaded();
  });

  test('Verify Login with Invalid Username', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const dashboardPage = new DashboardPage(page);
    await loginPage.login(
      'InvalidAdmin', VALID_PASSWORD);
    await loginPage.verifyInvalidCredentials();
  });

  test('Verify Login with Invalid Password', async ({ page }) => {

    const loginPage = new LoginPage(page);
    const dashboardPage = new DashboardPage(page);
    await loginPage.login(VALID_USERNAME, 'WrongPassword123')
    await loginPage.verifyInvalidCredentials();
  });

  test('Verify Login with Empty Credentials', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const dashboardPage = new DashboardPage(page);

    await loginPage.clickLogin();

    await loginPage.verifyRequiredFieldErrors();
  });

  test('Verify Logout Functionality', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const dashboardPage = new DashboardPage(page);

    await loginPage.login(VALID_USERNAME, VALID_PASSWORD);

    await dashboardPage.verifyDashboardLoaded();

    await dashboardPage.logout();

    await expect(
      loginPage.usernameInput
    ).toBeVisible();
  });

});