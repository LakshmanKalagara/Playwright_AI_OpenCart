import { Page, Locator } from '@playwright/test';

export class ProductPage {
    private readonly page: Page;

    // Locators
    private readonly txtQuantity: Locator;
    private readonly btnAddToCart: Locator;

    constructor(page: Page) {
        this.page = page;

        // Initialize locators with CSS selectors
        this.txtQuantity = page.locator('input[name="quantity"]');
        this.btnAddToCart = page.getByRole('button', { name: 'Add to Cart' });
    }

    /**
     * Verifies the product details page is displayed
     * @returns Promise<boolean> - true if the product page is visible
     */
    async isProductPageExists(): Promise<boolean> {
        try {
            return await this.page.getByRole('heading', { name: 'MacBook' }).first().isVisible();
        } catch (error) {
            console.log(`Error checking product page: ${error}`);
            return false;
        }
    }

    /**
     * Sets the product quantity
     * @param quantity - Quantity value to set
     */
    async setQuantity(quantity: string): Promise<void> {
        await this.txtQuantity.fill(quantity);
    }

    /**
     * Clicks the Add to Cart button
     * @returns Promise<void>
     */
    async clickAddToCart(): Promise<void> {
        await this.btnAddToCart.click();
    }

    /**
     * Verifies the product added success message is displayed
     * @returns Promise<boolean> - true if the success message is visible
     */
    async isProductAddedSuccessMessageVisible(): Promise<boolean> {
        try {
            return await this.page.getByText('Success: You have added').isVisible();
        } catch (error) {
            console.log(`Error checking product added message: ${error}`);
            return false;
        }
    }
}
