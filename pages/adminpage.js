const { expect } = require('@playwright/test');

class AdminPage {
  constructor(page) {
    this.page = page;
    this.addButton = page.getByRole('button', { name: 'Add' });
    
    // User Form Selectors
    this.userRoleDropdown = page.locator('.oxd-select-wrapper').first();
    this.statusDropdown = page.locator('.oxd-select-wrapper').nth(1);
    this.employeeNameInput = page.getByPlaceholder('Type for hints...');
    this.employeeOption = page.locator('.oxd-autocomplete-dropdown .oxd-autocomplete-option');
    this.usernameInput = page.locator('.oxd-form-row input').nth(1); // Usually index 1
    this.passwordInput = page.locator('input[type="password"]').first();
    this.confirmPasswordInput = page.locator('input[type="password"]').nth(1);
    this.saveButton = page.getByRole('button', { name: 'Save' });
    this.cancelButton = page.getByRole('button', { name: 'Cancel' });


    // Autocomplete dropdown option selectors (Renders attached to dynamic portal layout overlay)
    this.autocompleteDropdown = page.locator('.oxd-autocomplete-dropdown');
    this.autocompleteOption = page.locator('.oxd-autocomplete-option');

    // Users List Table / Search Filter Selectors
    this.searchForm = page.locator('.oxd-table-filter');
    this.searchUsernameInput = page.locator('.oxd-form-row input').first();
    this.searchButton = page.getByRole('button', { name: 'Search' });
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
    await this.page.getByRole('option', { name: roleName }).click();
  }

   /**
   * Performs dynamic employee name keyboard typing and dropdown element selection
   */
  async fillEmployeeName(prefix) {
    // 1. Click and focus on the input field
    await this.employeeNameInput.click();
    await this.employeeNameInput.fill('');
    
    // 2. Type sequentially to fire keystroke events (triggers OrangeHRM search autocomplete event loop)
    await this.employeeNameInput.pressSequentially(prefix, { delay: 250 });
    
    // 3. Wait for dynamic suggestion results to load
    await this.autocompleteDropdown.waitFor({ state: 'visible', timeout: 10000 });
    
    // 4. Resolve the first available suggestion element from dropdown
    const optionToSelect = this.autocompleteOption.first();
    await optionToSelect.waitFor({ state: 'visible', timeout: 5000 });
    
    // Capture the text of the option we are about to select (e.g. "Ranga Akunuri")
    const selectedEmployeeName = (await optionToSelect.textContent())?.trim() || '';
    
    // 5. Select/Click the suggestion option to record employee allocation (Hover first to ensure state stability)
    await optionToSelect.hover();
    await optionToSelect.click();
    
    // 6. Assert autocomplete suggestion closes successfully
    await expect(this.autocompleteDropdown).not.toBeVisible({ timeout: 5000 });
    
    // 7. Verify the input selection is fully recorded by checking its current state
    await expect(this.employeeNameInput).toHaveValue(selectedEmployeeName, { timeout: 5000 });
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
    // Wait for network requests to finish
    await this.page.waitForLoadState('networkidle');
    
    // Grab the first matched row inside table and fetch User Role cell (typically 3rd column in layout)
    const firstRowRoleCell = this.tableRow.first().locator('.oxd-table-cell').nth(2);
    return await firstRowRoleCell.textContent();
  }
}




module.exports = { AdminPage };