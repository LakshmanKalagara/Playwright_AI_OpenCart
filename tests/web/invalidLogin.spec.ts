/**
 * Test Case: Invalid Login Flow
 *
 * Tags: @master @sanity @web
 *
 * Steps:
 * 1) Navigate to the application URL
 * 2) Navigate to My Account -> Login
 * 3) Enter an invalid email and/or password
 * 4) Submit the form
 * 5) Verify authentication fails
 * 6) Verify the appropriate warning/error message
 * 7) Verify the customer is not authenticated
 */

import { test, expect } from '../../fixtures/pageFixtures';

test('Invalid Login Flow test @master @sanity @web', async ({ homePage, loginPage }) => {
    const invalidEmail = 'abcxyz@xyz.com';
    const invalidPassword = 'abcxyx';

    await test.step('1) Navigate to the application', async () => {
        expect(await homePage.isHomePageExists()).toBeTruthy();
    });

    await test.step('2) Navigate to My Account -> Login', async () => {
        await homePage.clickMyAccount();
        await homePage.clickLogin();
    });

    await test.step('3) Enter invalid credentials', async () => {
        await loginPage.enterEmail(invalidEmail);
        await loginPage.enterPassword(invalidPassword);
    });

    await test.step('4) Submit the login form', async () => {
        await loginPage.clickLogin();
    });

    await test.step('5) Verify authentication fails', async () => {
        await expect.poll(() => loginPage.isLoginWarningVisible()).toBeTruthy();
    });

    await test.step('6) Verify the appropriate warning message', async () => {
        await expect.poll(() => loginPage.getLoginWarningText())
            .toMatch(/^Warning: (No match for E-Mail Address and\/or Password\.|Your account has exceeded allowed number of login attempts\.)/);
    });

    await test.step('7) Verify the customer is not authenticated', async () => {
        expect(await loginPage.isLoginFormVisible()).toBeTruthy();
    });

    console.log('✅ Invalid Login Flow completed successfully!');
});
