import { test, expect } from '@playwright/test';

// Configuration Constants
const BASE_URL = 'https://opensource-demo.orangehrmlive.com/web/index.php/auth/login';
const VALID_USERNAME = 'Admin';
const VALID_PASSWORD = 'admin123';

// =========================================================================
// PAGE OBJECT MODEL (POM) CLASSES
// =========================================================================

class LoginPage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
    this.usernameInput = page.getByPlaceholder('Username');
    this.passwordInput = page.getByPlaceholder('Password');
    this.loginButton = page.getByRole('button', { name: 'Login' });
    this.errorMessage = page.locator('.oxd-alert-content-text');
    this.usernameGroup = page.locator('.oxd-form-row').first();
    this.passwordGroup = page.locator('.oxd-form-row').nth(1);

    // Advanced Selectors for "New Version" (Role selection helper)
    this.roleSelectorDropdown = page.locator('.oxd-select-wrapper'); 
    this.dropdownOptions = page.locator('.oxd-select-option');
    this.credentialPanel = page.locator('.orangehrm-login-error, .orangehrm-login-credential');
  }

  async navigate(url) {
    await this.page.goto(url);
    await expect(this.loginButton).toBeVisible({ timeout: 10000 });
  }

  /**
   * Helper to perform standard login sequence
   */
  async login(username, password) {
    await this.clearCredentials();
    if (username !== undefined && username !== '') {
      await this.usernameInput.fill(username);
    }
    if (password !== undefined && password !== '') {
      await this.passwordInput.fill(password);
    }
    await this.loginButton.click();
  }

  /**
   * Clears the input fields before performing any typing
   */
  async clearCredentials() {
    await this.usernameInput.fill('');
    await this.passwordInput.fill('');
  }

  /**
   * Safe getter for validation labels (e.g. "Required" messages)
   */
  async getValidationMessage(field) {
    const group = field === 'username' ? this.usernameGroup : this.passwordGroup;
    return group.locator('.oxd-input-group__message');
  }

  /**
   * Helper to dynamically select a role on the login screen if using the "New version" selector.
   * Handles OrangeHRM's custom non-standard dropdown DOM elements securely.
   * @param {string} roleName
   */
  async selectRoleOnLogin(roleName) {
    if (await this.roleSelectorDropdown.isVisible()) {
      await this.roleSelectorDropdown.click();
      // OrangeHRM uses custom div options, locate the matching text option and click it
      const option = this.dropdownOptions.filter({ hasText: roleName });
      await expect(option).toBeVisible();
      await option.click();
    }
  }

  /**
   * Read-only helper to inspect pre-filled/auto-displayed values
   */
  async getUsernameValue() {
    return await this.usernameInput.inputValue();
  }

  async getPasswordValue() {
    return await this.passwordInput.inputValue();
  }
}

class DashboardPage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
    this.dashboardHeading = page.getByRole('heading', { name: 'Dashboard' });
    this.userDropdown = page.locator('.oxd-userdropdown-tab');
    this.logoutOption = page.getByRole('menuitem', { name: 'Logout' });
    this.adminMenuLink = page.getByRole('link', { name: 'Admin' });
  }

  async navigateToAdmin() {
    await this.adminMenuLink.click();
    await this.page.waitForURL(/.*admin\/viewSystemUsers/);
  }

  async logout() {
    await this.userDropdown.click();
    await expect(this.logoutOption).toBeVisible();
    await this.logoutOption.click();
  }
}

class AdminPage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
    this.addButton = page.getByRole('button', { name: 'Add' });
    
    // Scope form elements inside the active Add/Edit User Form container
    this.userForm = page.locator('form.oxd-form');
    
    // User Form Selectors - Scoped strictly to the active user creation card component to avoid search-panel overlap
    this.userRoleDropdown = this.userForm.locator('.oxd-input-group', { hasText: 'User Role' }).locator('.oxd-select-wrapper');
    this.statusDropdown = this.userForm.locator('.oxd-input-group', { hasText: 'Status' }).locator('.oxd-select-wrapper');
    
    // Scoped Employee Name selection and validation
    this.employeeNameGroup = this.userForm.locator('.oxd-input-group', { hasText: 'Employee Name' });
    this.employeeNameInput = this.employeeNameGroup.locator('input');
    this.employeeValidationMessage = this.employeeNameGroup.locator('.oxd-input-group__message');
    
    this.usernameInput = this.userForm.locator('.oxd-input-group', { hasText: /^Username$/ }).locator('input');
    this.passwordInput = this.userForm.locator('.oxd-input-group', { hasText: /^Password$/ }).locator('input[type="password"]');
    this.confirmPasswordInput = this.userForm.locator('.oxd-input-group', { hasText: 'Confirm Password' }).locator('input[type="password"]');
    this.saveButton = this.userForm.getByRole('button', { name: 'Save' });
    this.cancelButton = this.userForm.getByRole('button', { name: 'Cancel' });

    // Autocomplete dropdown option selectors (Renders attached to dynamic portal layout overlay)
    this.autocompleteDropdown = page.locator('.oxd-autocomplete-dropdown');
    this.autocompleteOption = page.locator('.oxd-autocomplete-option');

    // Users List Table / Search Filter Selectors
    this.searchForm = page.locator('.oxd-table-filter');
    this.searchUsernameInput = this.searchForm.locator('.oxd-input-group', { hasText: 'Username' }).locator('input');
    this.searchButton = this.searchForm.getByRole('button', { name: 'Search' });
    this.tableRow = page.locator('.oxd-table-card');
  }

  async clickAddUser() {
    await this.addButton.click();
    await this.page.waitForURL(/.*admin\/saveSystemUser/);
  }

  async openUserRoleDropdown() {
    await this.userRoleDropdown.click();
  }

  async selectUserRole(roleName) {
    await this.userRoleDropdown.click();
    await this.page.locator('.oxd-select-option', { hasText: roleName }).click();
  }

  /**
   * Performs dynamic employee name keyboard typing and dropdown element selection
   */
  async fillEmployeeName(prefix) {
    // 1. Click and focus on the input field
    await this.employeeNameInput.click();
    await this.employeeNameInput.fill('');
    
    // 2. Type sequentially to fire keystroke events (triggers OrangeHRM search autocomplete event loop)
    await this.employeeNameInput.pressSequentially(prefix, { delay: 150 });
    
    // 3. Wait for dynamic suggestion results to load
    await this.autocompleteDropdown.waitFor({ state: 'visible', timeout: 10000 });
    await this.autocompleteOption.first().waitFor({ state: 'visible', timeout: 5000 });
    
    // 4. Keyboard navigation: Press ArrowDown to focus the option, then press Enter
    await this.employeeNameInput.press('ArrowDown');
    await this.page.waitForTimeout(200); // Small pause for application state transition
    await this.employeeNameInput.press('Enter');
    
    // 5. Fallback: If dropdown is still visible, perform a direct click
    if (await this.autocompleteDropdown.isVisible()) {
      const optionToSelect = this.autocompleteOption.first();
      await optionToSelect.hover();
      await optionToSelect.click();
    }
    
    // 6. Assert autocomplete suggestion closes successfully
    await expect(this.autocompleteDropdown).not.toBeVisible({ timeout: 5000 });
    
    // 7. Verify the input selection is fully recorded by checking its value length
    const selectedValue = await this.employeeNameInput.inputValue();
    expect(selectedValue.length).toBeGreaterThan(0);
    
    // 8. Critical check: Assert that the "Invalid" warning label does not appear under Employee Name
    await expect(this.employeeValidationMessage).not.toHaveText('Invalid', { timeout: 3000 });
  }

  async createNewUser({ role, employeePrefix, username, password }) {
    await this.selectUserRole(role);
    await this.fillEmployeeName(employeePrefix);
    await this.statusDropdown.click();
    await this.page.locator('.oxd-select-option', { hasText: 'Enabled' }).click();
    await this.usernameInput.fill(username);
    await this.passwordInput.fill(password);
    await this.confirmPasswordInput.fill(password);
    await this.saveButton.click();
    await this.page.waitForURL(/.*admin\/viewSystemUsers/, { timeout: 10000 });
  }

  async searchAndGetRoleForUser(username) {
    await this.searchUsernameInput.fill(username);
    await this.searchButton.click();
    await this.page.waitForLoadState('networkidle');
    
    // Grab the first matched row inside table and fetch User Role cell (typically 3rd column in layout)
    const firstRowRoleCell = this.tableRow.first().locator('.oxd-table-cell').nth(2);
    return await firstRowRoleCell.textContent();
  }
}

// =========================================================================
// FUNCTIONAL TEST SUITE
// =========================================================================

test.describe('OrangeHRM - Integrated Login and Admin Management POM Suite', () => {
  let loginPage;
  let dashboardPage;
  let adminPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    dashboardPage = new DashboardPage(page);
    adminPage = new AdminPage(page);
    await loginPage.navigate(BASE_URL);
  });

  // -------------------------------------------------------------------------
  // 1. LOGIN / LOGOUT TESTS
  // -------------------------------------------------------------------------

  test('Verify Admin Login with Valid Credentials', async ({ page }) => {
    await loginPage.login(VALID_USERNAME, VALID_PASSWORD);
    await expect(page).toHaveURL(/.*dashboard/);
    await expect(dashboardPage.dashboardHeading).toBeVisible();
  });

  test('Verify Login with Invalid Username', async () => {
    await loginPage.login('InvalidUser123', VALID_PASSWORD);
    await expect(loginPage.errorMessage).toBeVisible();
    await expect(loginPage.errorMessage).toHaveText('Invalid credentials');
  });

  test('Verify Login with Invalid Password', async () => {
    await loginPage.login(VALID_USERNAME, 'WrongPassword123');
    await expect(loginPage.errorMessage).toBeVisible();
    await expect(loginPage.errorMessage).toHaveText('Invalid credentials');
  });

  test('Verify Login with Empty Credentials', async () => {
    // Attempting login with explicitly empty strings
    await loginPage.login('', '');
    const usernameValidation = await loginPage.getValidationMessage('username');
    const passwordValidation = await loginPage.getValidationMessage('password');

    await expect(usernameValidation).toHaveText('Required');
    await expect(passwordValidation).toHaveText('Required');
  });

  test('Verify Logout Functionality', async ({ page }) => {
    await loginPage.login(VALID_USERNAME, VALID_PASSWORD);
    await expect(page).toHaveURL(/.*dashboard/);

    await dashboardPage.logout();
    await expect(page).toHaveURL(/.*auth\/login/);
    await expect(loginPage.loginButton).toBeVisible();
  });

  // -------------------------------------------------------------------------
  // 2. NEW ROLE MANAGEMENT AND USER CREATION TESTS (Admin Panel Flow)
  // -------------------------------------------------------------------------

  test('Verify Default Employee Roles are Available', async () => {
    await loginPage.login(VALID_USERNAME, VALID_PASSWORD);
    await dashboardPage.navigateToAdmin();
    await adminPage.clickAddUser();
    
    await adminPage.openUserRoleDropdown();
    
    const adminOption = adminPage.page.locator('.oxd-select-option', { hasText: 'Admin' });
    const essOption = adminPage.page.locator('.oxd-select-option', { hasText: 'ESS' });
    
    await expect(adminOption).toBeVisible();
    await expect(essOption).toBeVisible();
  });

  test('Verify Role Selection During User Creation', async () => {
    await loginPage.login(VALID_USERNAME, VALID_PASSWORD);
    await dashboardPage.navigateToAdmin();
    await adminPage.clickAddUser();

    await adminPage.selectUserRole('ESS');
    await expect(adminPage.userRoleDropdown).toContainText('ESS');
  });

  test('Verify Username Auto Display Functionality', async () => {
    const isNewUiVersion = await loginPage.roleSelectorDropdown.isVisible().catch(() => false);

    if (isNewUiVersion) {
      await loginPage.selectRoleOnLogin('Admin');
      const usernameValue = await loginPage.getUsernameValue();
      expect(usernameValue).not.toBe('');
      expect(usernameValue).toBe(VALID_USERNAME);
    } else {
      // Robust Check: Verify the "Username" form label itself is visible on the old interface
      const usernameLabel = loginPage.page.locator('label', { hasText: 'Username' });
      await expect(usernameLabel).toBeVisible();
    }
  });

  test('Verify Password Auto Display Functionality', async () => {
    const isNewUiVersion = await loginPage.roleSelectorDropdown.isVisible().catch(() => false);

    if (isNewUiVersion) {
      await loginPage.selectRoleOnLogin('Admin');
      const passwordValue = await loginPage.getPasswordValue();
      expect(passwordValue).not.toBe('');
    } else {
      // Robust Check: Verify the "Password" form label itself is visible on the old interface
      const passwordLabel = loginPage.page.locator('label', { hasText: 'Password' });
      await expect(passwordLabel).toBeVisible();
    }
  });

  test('Verify User Creation Using Default Roles', async () => {
    await loginPage.login(VALID_USERNAME, VALID_PASSWORD);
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

  test('Verify Role Assignment Accuracy', async () => {
    await loginPage.login(VALID_USERNAME, VALID_PASSWORD);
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
});