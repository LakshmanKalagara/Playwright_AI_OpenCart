/**
 * Test Case: Add Product to Cart
 *
 * Tags: @master @sanity @web
 *
 * Steps:
 * 1) Navigate to the application URL
 * 2) Search for a valid known product
 * 3) Open the product details page
 * 4) Verify the product details are displayed
 * 5) Set the required quantity when the product supports quantity selection
 * 6) Click Add to Cart
 * 7) Verify the product-added success/confirmation message
 * 8) Open the shopping cart
 * 9) Verify the selected product is present
 * 10) Verify the displayed quantity matches the requested quantity
 */

import { test, expect } from '../../fixtures/pageFixtures';

test('Add Product to Cart test @master @sanity @web', async ({ homePage, productPage, cartPage }) => {
    const productName = 'MacBook';
    const quantity = '1';

    await test.step('1) Navigate to the application', async () => {
        expect(await homePage.isHomePageExists()).toBeTruthy();
    });

    await test.step('2) Search for a valid known product', async () => {
        await homePage.enterSearchTerm(productName);
    });

    await test.step('3) Open the product details page', async () => {
        await homePage.clickMacBook();
    });

    await test.step('4) Verify the product details are displayed', async () => {
        const isProductPage = await productPage.isProductPageExists();
        expect(isProductPage).toBeTruthy();
    });

    await test.step('5) Set the required quantity', async () => {
        await productPage.setQuantity(quantity);
    });

    await test.step('6) Click Add to Cart', async () => {
        await productPage.clickAddToCart();
    });

    await test.step('7) Verify the product-added success message', async () => {
        await expect.poll(() => productPage.isProductAddedSuccessMessageVisible()).toBeTruthy();
    });

    await test.step('8) Open the shopping cart', async () => {
        await homePage.clickShoppingCart();
    });

    await test.step('9) Verify the selected product is present', async () => {
        const isProductPresent = await cartPage.isProductInCart(productName);
        expect(isProductPresent).toBeTruthy();
    });

    await test.step('10) Verify the displayed quantity matches the requested quantity', async () => {
        const cartQuantity = await cartPage.getProductQuantity();
        expect(cartQuantity).toBe(quantity);
    });

    console.log('✅ Add Product to Cart completed successfully!');
});
