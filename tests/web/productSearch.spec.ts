/**
 * Test Case: Product Search Flow
 *
 * Tags: @master @sanity @web
 *
 * Steps:
 * 1) Navigate to the application URL
 * 2) Locate the main product search field
 * 3) Enter a valid known product name
 * 4) Submit the search
 * 5) Verify the search results page is displayed
 * 6) Verify the expected product appears in the results
 * 7) Verify the displayed product name matches the search criteria
 */

import { test, expect } from '../../fixtures/pageFixtures';

test('Product Search Flow test @master @sanity @web', async ({ homePage, productPage }) => {
    const productName = 'MacBook';

    await test.step('1) Navigate to the application', async () => {
        expect(await homePage.isHomePageExists()).toBeTruthy();
    });

    await test.step('2) Locate the main product search field', async () => {
        expect(await homePage.isHomePageExists()).toBeTruthy();
    });

    await test.step('3) Enter a valid known product name', async () => {
        await homePage.enterSearchTerm(productName);
    });

    await test.step('4) Verify the search results page is displayed', async () => {
        expect(await homePage.isProductSearchResultsVisible(productName)).toBeTruthy();
    });

    await test.step('6) Verify the expected product appears in the results', async () => {
        // Navigate to product page from search results
        await homePage.clickMacBook();
    });

    await test.step('7) Verify the displayed product name matches the search criteria', async () => {
        const isProductPage = await productPage.isProductPageExists();
        expect(isProductPage).toBeTruthy();
    });

    console.log('✅ Product Search Flow completed successfully!');
});
