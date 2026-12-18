/**
 * Test Case: User Registration Flow
 *
 * Tags: @master @sanity @web
 *
 * Steps:
 * 1) Navigate to the application URL
 * 2) Navigate to My Account -> Register
 * 3) Verify the registration page is displayed
 * 4) Generate a unique customer email
 * 5) Enter valid values for First Name, Last Name, Email, and Password
 * 6) Accept the Privacy Policy
 * 7) Submit the registration form
 * 8) Verify registration succeeds
 * 9) Verify the account-created confirmation message
 * 10) Verify the newly created account is available through account navigation
 */

import { test, expect } from '../../fixtures/pageFixtures';
import { RandomDataUtil } from '../../utils/dataGenerator';

test('User Registration Flow test @master @sanity @web', async ({ homePage, registerPage }) => {
    const firstName = RandomDataUtil.getFirstName();
    const lastName = RandomDataUtil.getLastName();
    const email = RandomDataUtil.getEmail();
    const telephone = RandomDataUtil.getPhoneNumber();
    const password = RandomDataUtil.getPassword();

    await test.step('1) Navigate to the application', async () => {
        expect(await homePage.isHomePageExists()).toBeTruthy();
    });

    await test.step('2) Navigate to My Account -> Register', async () => {
        await homePage.clickMyAccount();
        await homePage.clickRegister();
    });

    await test.step('3) Verify the registration page is displayed', async () => {
        expect(await registerPage.isRegistrationPageExists()).toBeTruthy();
    });

    await test.step('4) Generate a unique customer email', async () => {
        expect(email).toContain('@');
    });

    await test.step('5) Enter valid registration details', async () => {
        await registerPage.enterFirstName(firstName);
        await registerPage.enterLastName(lastName);
        await registerPage.enterEmail(email);
        await registerPage.enterTelephoneIfPresent(telephone);
        await registerPage.enterPassword(password);
        await registerPage.enterPasswordConfirmationIfPresent(password);
    });

    await test.step('6) Accept the Privacy Policy', async () => {
        await registerPage.acceptPrivacyPolicy();
    });

    await test.step('7) Submit the registration form', async () => {
        await registerPage.clickContinue();
    });

    await test.step('8) Verify registration succeeds', async () => {
        await expect.poll(() => registerPage.isRegistrationSuccessMessageVisible(), { timeout: 15000 }).toBeTruthy();
    });

    await test.step('9) Verify the account-created confirmation message', async () => {
        await expect.poll(() => registerPage.isRegistrationSuccessMessageVisible(), { timeout: 15000 }).toBeTruthy();
    });

    await test.step('10) Verify the newly created account is available through account navigation', async () => {
        expect(await homePage.isAuthenticatedAccountNavigationVisible()).toBeTruthy();
    });

    console.log('✅ User Registration Flow completed successfully!');
});
