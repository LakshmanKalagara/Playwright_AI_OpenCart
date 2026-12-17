import { Page, Locator } from '@playwright/test';

export class CartPage {
    private readonly page: Page;

    // Locators
    private readonly productRow: Locator;
    private readonly txtProductName: Locator;
    private readonly txtProductQuantity: Locator;
    private readonly txtProductPrice: Locator;
    private readonly txtCartTotal: Locator;

    constructor(page: Page) {
        this.page = page;

        // Initialize locators with CSS selectors
        this.productRow = page.getByRole('row').filter({ has: page.locator('a[href*="product_id"]') });
        this.txtProductName = this.productRow.locator('a').filter({ hasText: /\S/ }).first();
        this.txtProductQuantity = this.productRow.getByRole('textbox');
        this.txtProductPrice = this.productRow.getByRole('cell').nth(3);
        this.txtCartTotal = page.getByRole('row')
            .filter({ has: page.getByText('Total', { exact: true }) })
            .getByRole('cell')
            .last();
    }

    /**
     * Verifies the shopping cart page is displayed
     * @returns Promise<boolean> - true if the cart page is visible
     */
    async isCartPageExists(): Promise<boolean> {
        try {
            return await this.page.getByRole('heading', { name: 'Shopping Cart' }).isVisible();
        } catch (error) {
            console.log(`Error checking cart page: ${error}`);
            return false;
        }
    }

    /**
     * Verifies that a product is present in the cart
     * @param productName - Expected product name
     * @returns Promise<boolean> - true if the product is found in the cart
     */
    async isProductInCart(productName: string): Promise<boolean> {
        try {
            return await this.txtProductName.filter({ hasText: productName }).isVisible();
        } catch (error) {
            console.log(`Error checking product in cart: ${error}`);
            return false;
        }
    }

    /**
     * Gets the product name from the cart
     * @returns Promise<string> - The product name text
     */
    async getProductName(): Promise<string> {
        return await this.txtProductName.textContent() ?? '';
    }

    /**
     * Gets the product quantity from the cart
     * @returns Promise<string> - The product quantity text
     */
    async getProductQuantity(): Promise<string> {
        return await this.txtProductQuantity.inputValue() ?? '';
    }

    /**
     * Gets the product price from the cart
     * @returns Promise<string> - The product price text
     */
    async getProductPrice(): Promise<string> {
        return await this.txtProductPrice.first().textContent() ?? '';
    }

    /**
     * Gets the cart total
     * @returns Promise<string> - The cart total text
     */
    async getCartTotal(): Promise<string> {
        return await this.txtCartTotal.last().textContent() ?? '';
    }
}
