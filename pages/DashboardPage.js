const { expect } = require('@playwright/test');

class DashboardPage {
    constructor(page) {
        this.page = page;

        this.dashboardHeader = page.getByRole('heading', {
            name: 'Dashboard'
        });

        this.userDropdown = page.locator('.oxd-userdropdown-tab');

        this.logoutOption = page.getByRole('menuitem', {
            name: 'Logout'
        });
        constructor(page) 
   
        // test2
    this.dashboardHeading = page.getByRole('heading', { name: 'Dashboard' });
    this.userDropdown = page.locator('.oxd-userdropdown-tab');
    this.logoutOption = page.getByRole('menuitem', { name: 'Logout' });
    this.adminMenuLink = page.getByRole('link', { name: 'Admin' });
  

    }

    async verifyDashboardLoaded() {
        await expect(this.page).toHaveURL(/.*dashboard\/index/);
        await expect(this.dashboardHeader).toBeVisible();
    }

    async logout() {
        await expect(this.userDropdown).toBeVisible();
        await this.userDropdown.click();

        await expect(this.logoutOption).toBeVisible();
        await this.logoutOption.click();

        await expect(this.page).toHaveURL(/.*login/);
 
   }


// test2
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


module.exports = { DashboardPage };

