const { expect } = require('@playwright/test');

class LoginPage {
    constructor(page) {
        this.page = page;

        this.usernameInput = page.getByPlaceholder('Username');
        this.passwordInput = page.getByPlaceholder('Password');
        this.loginButton = page.getByRole('button', { name: 'Login' });
        this.errorAlert =page.locator('.oxd-alert-content-text');
        this.requiredMessages = page.locator('.oxd-input-group__message');

        //testcase.2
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


    async navigateToLoginPage() {
        await this.page.goto(
            'https://opensource-demo.orangehrmlive.com/web/index.php/auth/login'
        );
        // Already logged in via cookies
        if (this.page.url().includes('/dashboard/\index/')) {
            return;
        }
        await expect(this.usernameInput).toBeVisible();
        await expect(this.passwordInput).toBeVisible();
        await expect(this.loginButton).toBeVisible();
    }

    async login(username, password) {
        await this.usernameInput.fill(username);
        await this.passwordInput.fill(password);

        await expect(this.loginButton).toBeEnabled();
        await this.loginButton.click();
    }

    async clickLogin() {
        await expect(this.loginButton).toBeEnabled();
        await this.loginButton.click();
    }

    async verifyInvalidCredentials() {
        await expect(this.errorAlert).toBeVisible();
        await expect(this.errorAlert).toHaveText('Invalid credentials');
    }

    async verifyRequiredFieldErrors() {
        await expect(this.requiredMessages).toHaveCount(2);
        await expect(this.requiredMessages.first()).toHaveText('Required');
        await expect(this.requiredMessages.last()).toHaveText('Required');
    }

    async DASHBOARD_URL() {
        await this.page.goto('https://opensource-demo.orangehrmlive.com/web/index.php/dashboard/index');
    }

    //-----------------------------------------------------------------------------------------------------------------------------------------//
    //  testecase.2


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

module.exports = { LoginPage };

