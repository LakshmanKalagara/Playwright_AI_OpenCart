/**
 * Test Case: Valid Login Flow
 *
 * Tags: @master @sanity @web
 *
 * Steps:
 * 1) Navigate to the application URL
 * 2) Navigate to My Account -> Login
 * 3) Verify the login page is displayed
 * 4) Enter valid customer credentials from test data
 * 5) Submit the login form
 * 6) Verify successful authentication
 * 7) Verify the user is redirected to the My Account section
 * 8) Verify the account dashboard is visible
 */

import { test, expect } from '../../fixtures/pageFixtures';
import dotenv from 'dotenv';

dotenv.config();

test('Valid Login Flow test @master @sanity @web', async ({ homePage, loginPage, myAccountPage }) => {
    const email = process.env.APP_EMAIL?.trim();
    const password = process.env.APP_PASSWORD?.trim();
    if (!email || !password) {
        throw new Error('APP_EMAIL and APP_PASSWORD must be configured in .env.');
    }

    await test.step('1) Navigate to the application', async () => {
        expect(await homePage.isHomePageExists()).toBeTruthy();
    });

    await test.step('2) Navigate to My Account -> Login', async () => {
        await homePage.clickMyAccount();
        await homePage.clickLogin();
    });

    await test.step('3) Verify the login page is displayed', async () => {
        expect(await loginPage.isLoginPageExists()).toBeTruthy();
    });

    await test.step('4) Enter valid customer credentials', async () => {
        await loginPage.enterEmail(email);
        await loginPage.enterPassword(password);
    });

    await test.step('5) Submit the login form', async () => {
        await loginPage.clickLogin();
    });

    await test.step('6) Verify successful authentication', async () => {
        await expect.poll(() => myAccountPage.isMyAccountPageExists()).toBeTruthy();
    });

    await test.step('7) Verify the user is redirected to the My Account section', async () => {
        const isMyAccount = await myAccountPage.isMyAccountPageExists();
        expect(isMyAccount).toBeTruthy();
    });

    await test.step('8) Verify the account dashboard is visible', async () => {
        const isDashboardVisible = await myAccountPage.isMyAccountPageExists();
        expect(isDashboardVisible).toBeTruthy();
    });

    console.log('✅ Valid Login Flow completed successfully!');
});
