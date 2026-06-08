import { test, expect } from '@playwright/test';
import fs from 'fs';
import path from 'path';
import { LoginPage } from '../pages/loginpage';

test('auth setup', async ({ page }) => {

  const authFile = '.auth/user.json';

  const loginPage = new LoginPage(page);

  // open login page
  await loginPage.gotoLoginPage();

  // login
  await loginPage.login(
    'user@phptravels.com',
    'demouser'
  );

  // VERY IMPORTANT
  await page.waitForURL('**/dashboard');

  // verify login success
  await expect(page).toHaveURL(/dashboard/);

  // create auth folder
  const dir = path.dirname(authFile);

  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  // save auth state
  await page.context().storageState({
    path: authFile
  });

  console.log('Auth Saved Successfully');
});