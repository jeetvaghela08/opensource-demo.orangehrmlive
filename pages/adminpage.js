const { expect } = require('@playwright/test');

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
    
    // 3. Wait for dynamic suggestion results container to load and be visible
    await this.autocompleteDropdown.waitFor({ state: 'visible', timeout: 10000 });
    
    // 4. Locate the first available option returned by the search query
    const optionToSelect = this.autocompleteOption.first();
    await expect(optionToSelect).toBeVisible({ timeout: 10000 });
    
    // 5. Directly click the option in the DOM. This is much more reliable than keypresses (ArrowDown/Enter) 
    // which can be flaky depending on system focus or browser performance.
    await optionToSelect.click();
    
    // 6. Assert autocomplete suggestion closes successfully
    await expect(this.autocompleteDropdown).not.toBeVisible({ timeout: 5000 });
    
    // 7. Verify the input selection is fully recorded by checking its value length
    const selectedValue = await this.employeeNameInput.inputValue();
    expect(selectedValue.length).toBeGreaterThan(0);
    
    // 8. Critical check: Assert that the "Invalid" warning label does not appear under Employee Name
    // This ensures that OrangeHRM accepted the selected employee successfully.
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



module.exports = { AdminPage };