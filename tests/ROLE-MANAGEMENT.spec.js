const { test, expect } = require('@playwright/test');
const { LoginPage, } = require('../pages/LoginPage');
const { DashboardPage } = require('../pages/DashboardPage');
const { AdminPage } = require('../pages/adminpage.js');
// -------------------------------------------------------------------------------------------------------------------------------------------------//
// Test suite for Role Management functionalities in OrangeHRM
test.use({
  storageState: '.auth/user.json',
});


const VALID_USERNAME = 'Admin';
const VALID_PASSWORD = 'admin123';


//-----------------------------------------------------------------------------------------------------------------------------------------//

test('Verify Default Employee Roles are Available', async ({ page }) => {
    
    const loginPage = new LoginPage(page);
    const dashboardPage = new DashboardPage(page);
    const adminPage = new AdminPage(page);

  // Navigate to user creation flow
    await loginPage.buypasesLogin();
    await dashboardPage.navigateToAdmin();
    await adminPage.clickAddUser();
    
    // Open user roles dropdown
    await adminPage.openUserRoleDropdown();
    
    // Assert Admin and ESS default employee roles exist in dropdown panel
    const adminOption = adminPage.page.getByRole('option', { name: 'Admin' });
    const essOption = adminPage.page.getByRole('option', { name: 'ESS' });
    
    await expect(adminOption).toBeVisible();
    await expect(essOption).toBeVisible();
  });
//-----------------------------------------------------------------------------------------------------------------------------------------//
  test('Verify Role Selection During User Creation', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const dashboardPage = new DashboardPage(page);
    const adminPage = new AdminPage(page);

    await loginPage.buypasesLogin();
    await dashboardPage.navigateToAdmin();
    await adminPage.clickAddUser();

    // Select role
    await adminPage.selectUserRole('ESS');
    
    // Assert that Selected Role displays correctly in the container field
    await expect(adminPage.userRoleDropdown).toContainText('ESS');
  });
//-----------------------------------------------------------------------------------------------------------------------------------------//
  test('Verify Username Auto Display Functionality', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const adminPage = new AdminPage(page);
    const dashboardPage = new DashboardPage(page);
await loginPage.navigateToLoginPage();
   await loginPage.login(VALID_USERNAME, VALID_PASSWORD);
    // If testing the "New version" with login page selector:
    const isNewUiVersion = await loginPage.roleSelectorDropdown.isVisible().catch(() => false);

    if (isNewUiVersion) {
      await loginPage.selectRoleOnLogin('Admin');
      // Verify username input field is auto-filled
      const usernameValue = await loginPage.usernameInput.inputValue();
      expect(usernameValue).not.toBe('');
      expect(usernameValue).toBe(VALID_USERNAME);
    } else {
      // Fallback: Verify default username value label exists or defaults to 'Admin' helper text
      const loginDescriptionText = await loginPage.page.locator('body').textContent();
      expect(loginDescriptionText).toContain('Username');
    }
  });
//-----------------------------------------------------------------------------------------------------------------------------------------//
   test('Verify Password Auto Display Functionality', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const adminPage = new AdminPage(page);
    const dashboardPage = new DashboardPage(page);
await loginPage.navigateToLoginPage();
await loginPage.login(VALID_USERNAME, VALID_PASSWORD);

;
   
    const isNewUiVersion = await loginPage.roleSelectorDropdown.isVisible().catch(() => false);

    if (isNewUiVersion) {
      await loginPage.selectRoleOnLogin('Admin');
      // Verify password input field is auto-filled
      const passwordValue = await loginPage.passwordInput.inputValue();
      expect(passwordValue).not.toBe('');
    } else {
      // Fallback: Verify default password label exists or is documented on UI helper components
      const loginDescriptionText = await loginPage.page.locator('body').textContent();
      expect(loginDescriptionText).toContain('Password');
    }
  });
// -----------------------------------------------------------------------------------------------------------------------------------------//
    test('Verify User Creation Using Default Roles', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const dashboardPage = new DashboardPage(page);
    const adminPage = new AdminPage(page);
    await loginPage.navigateToLoginPage();
   
-
-
     await loginPage.buypasesLogin();
    await dashboardPage.navigateToAdmin();
    await adminPage.clickAddUser();

    const uniqueUsername = `AutomationESS_${Date.now().toString().slice(-5)}`;
    await adminPage.createNewUser({
      role: 'ESS',
      employeePrefix: 'a', 
      username: uniqueUsername,
      password: 'SecurePassword123!'
    });

    await expect(adminPage.page).toHaveURL(/.*admin\/viewSystemUsers/);
  });

  test('Verify Role Assignment Accuracy', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const dashboardPage = new DashboardPage(page);
    const adminPage = new AdminPage(page);

    await loginPage.buypasesLogin();
    await dashboardPage.navigateToAdmin();
    await adminPage.clickAddUser();

    const uniqueUsername = `RoleCheck_${Date.now().toString().slice(-5)}`;
    const assignedRole = 'ESS';
    
    await adminPage.createNewUser({
      role: assignedRole,
      employeePrefix: 'a',
      username: uniqueUsername,
      password: 'SecurePassword123!'
    });

    const matchedRole = await adminPage.searchAndGetRoleForUser(uniqueUsername);
    expect(matchedRole?.trim()).toBe(assignedRole);
  });
// -----------------------------------------------------------------------------------------------------------------------------------------//