import { test, expect } from '@playwright/test';
import fs from 'fs';
import path from 'path';
import { LoginPage } from '../pages/loginpage';
import dotenv from 'dotenv';
dotenv.config();

const VALID_USERNAME = 'Admin';
const VALID_PASSWORD = 'admin123';



test('auth setup', async ({ page }) => {

  const authFile = '.auth/user.json';

  const loginPage = new LoginPage(page);

  // open login page
  await loginPage.navigateToLoginPage();


  // login
  await loginPage.login(VALID_USERNAME, VALID_PASSWORD);

  // IMPORTANT:
  // wait for dashboard after successful login
  await page.waitForURL('**/dashboard\/index');

  // verify dashboard opened
  await expect(page).toHaveURL(/dashboard\/index/);

  // create auth folder
  const dir = path.dirname(authFile);

  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  // save auth state
  await page.context().storageState({
    path: authFile
  });

  console.log('Auth File Created Successfully');
});