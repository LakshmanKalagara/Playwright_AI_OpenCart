/**
 * Test Case: Logout Flow
 *
 * Tags: @master @sanity @web
 *
 * Steps:
 * 1) Navigate to the application URL
 * 2) Log in using valid customer credentials
 * 3) Verify authentication succeeds
 * 4) Navigate to the account logout option
 * 5) Click Logout
 * 6) Verify the logout confirmation page is displayed
 * 7) Click Continue
 * 8) Verify the expected redirect to the homepage
 * 9) Verify authenticated account options are no longer available
 */

import { test, expect } from '../../fixtures/pageFixtures';
import { RandomDataUtil } from '../../utils/dataGenerator';

test('Logout Flow test @master @sanity @web', async ({ homePage, registerPage, myAccountPage, logoutPage }) => {
    const firstName = RandomDataUtil.getFirstName();
    const lastName = RandomDataUtil.getLastName();
    const email = RandomDataUtil.getEmail();
    const telephone = RandomDataUtil.getPhoneNumber();
    const password = RandomDataUtil.getPassword();

    await test.step('1) Navigate to the application', async () => {
        expect(await homePage.isHomePageExists()).toBeTruthy();
    });

    await test.step('2) Create and authenticate a customer for the logout flow', async () => {
        await homePage.clickMyAccount();
        await homePage.clickRegister();
        await registerPage.enterFirstName(firstName);
        await registerPage.enterLastName(lastName);
        await registerPage.enterEmail(email);
        await registerPage.enterTelephoneIfPresent(telephone);
        await registerPage.enterPassword(password);
        await registerPage.enterPasswordConfirmationIfPresent(password);
        await registerPage.acceptPrivacyPolicy();
        await registerPage.clickContinue();
        await expect.poll(() => registerPage.isRegistrationSuccessMessageVisible()).toBeTruthy();
    });

    await test.step('3) Verify authentication succeeds', async () => {
        expect(await homePage.isAuthenticatedAccountNavigationVisible()).toBeTruthy();
    });

    await test.step('4) Navigate to and select the account logout option', async () => {
        await myAccountPage.clickLogout();
    });

    await test.step('5) Verify the logout confirmation page is displayed', async () => {
        const isLogoutPage = await logoutPage.isLogoutPageExists();
        expect(isLogoutPage).toBeTruthy();
    });

    await test.step('6) Click Continue', async () => {
        await logoutPage.clickContinue();
    });

    await test.step('7) Verify the expected redirect to the homepage', async () => {
        expect(await homePage.isHomePageExists()).toBeTruthy();
    });

    await test.step('8) Verify authenticated account options are no longer available', async () => {
        expect(await homePage.isAuthenticatedAccountNavigationVisible()).toBeFalsy();
    });

    console.log('✅ Logout Flow completed successfully!');
});
