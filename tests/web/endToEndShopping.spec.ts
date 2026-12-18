/**
 * Test Case: End-to-End Shopping Flow
 *
 * Tags: @master @sanity @regression @end-to-end @web
 *
 * Steps:
 * 1) Navigate to the application URL
 * 2) Register a new customer using dynamically generated unique data
 * 3) Verify successful registration
 * 4) Log out
 * 5) Log in again using the newly created credentials
 * 6) Verify successful authentication
 * 7) Search for a known product
 * 8) Open the product details page
 * 9) Add the product to the cart
 * 10) Open the shopping cart
 * 11) Verify the correct product
 * 12) Verify the quantity
 * 13) Verify the product price
 * 14) Verify the applicable cart total
 * 15) Verify the complete journey finishes without errors
 */

import { test, expect } from '../../fixtures/pageFixtures';
import { RandomDataUtil } from '../../utils/dataGenerator';

test('End-to-End Shopping Flow test @master @sanity @regression @end-to-end @web', async ({
    homePage,
    registerPage,
    loginPage,
    myAccountPage,
    logoutPage,
    productPage,
    cartPage,
}) => {
    const firstName = RandomDataUtil.getFirstName();
    const lastName = RandomDataUtil.getLastName();
    const email = RandomDataUtil.getEmail();
    const telephone = RandomDataUtil.getPhoneNumber();
    const password = RandomDataUtil.getPassword();
    const productName = 'MacBook';
    const quantity = '1';

    await test.step('1) Navigate to the application', async () => {
        expect(await homePage.isHomePageExists()).toBeTruthy();
    });

    await test.step('2) Register a new customer using dynamically generated unique data', async () => {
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
    });

    await test.step('3) Verify successful registration', async () => {
        await expect.poll(() => registerPage.isRegistrationSuccessMessageVisible()).toBeTruthy();
    });

    await test.step('4) Log out', async () => {
        await myAccountPage.clickLogout();
    });

    await test.step('5) Log in again using the newly created credentials', async () => {
        await logoutPage.clickContinue();
        await homePage.clickMyAccount();
        await homePage.clickLogin();
        await loginPage.login(email, password);
    });

    await test.step('6) Verify successful authentication', async () => {
        await expect.poll(() => myAccountPage.isMyAccountPageExists()).toBeTruthy();
    });

    await test.step('7) Search for a known product', async () => {
        await homePage.enterSearchTerm(productName);
    });

    await test.step('8) Open the product details page', async () => {
        await homePage.clickMacBook();
    });

    await test.step('9) Add the product to the cart', async () => {
        await productPage.setQuantity(quantity);
        await productPage.clickAddToCart();
        await expect.poll(() => productPage.isProductAddedSuccessMessageVisible()).toBeTruthy();
    });

    await test.step('10) Open the shopping cart', async () => {
        await homePage.clickShoppingCart();
    });

    await test.step('11) Verify the correct product', async () => {
        const isProductPresent = await cartPage.isProductInCart(productName);
        expect(isProductPresent).toBeTruthy();
    });

    await test.step('12) Verify the quantity', async () => {
        const cartQuantity = await cartPage.getProductQuantity();
        expect(cartQuantity).toBe(quantity);
    });

    await test.step('13) Verify the product price', async () => {
        const productPrice = await cartPage.getProductPrice();
        expect(productPrice).toContain('$602.00');
    });

    await test.step('14) Verify the applicable cart total', async () => {
        const cartTotal = await cartPage.getCartTotal();
        expect(cartTotal).toContain('$602.00');
    });

    await test.step('15) Verify the complete journey finishes without errors', async () => {
        expect(await cartPage.isCartPageExists()).toBeTruthy();
    });

    console.log('✅ End-to-End Shopping Flow completed successfully!');
});
