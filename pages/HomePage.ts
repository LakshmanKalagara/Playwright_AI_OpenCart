import { Page, Locator } from '@playwright/test';
import { RegisterPage } from './RegisterPage';
import { LoginPage } from './LoginPage';
import { CartPage } from './CartPage';
import { ProductPage } from './ProductPage';

export class HomePage {
    private readonly page: Page;

    // Locators
    private readonly lnkMyAccount: Locator;
    private readonly lnkRegister: Locator;
    private readonly lnkLogin: Locator;
    private readonly txtSearch: Locator;
    private readonly lnkShoppingCart: Locator;
    private readonly lnkMacBook: Locator;

    constructor(page: Page) {
        this.page = page;

        // Initialize locators with CSS selectors
        this.lnkMyAccount = page.getByRole('link', { name: /My Account/ }).first();
        this.lnkRegister = page.getByRole('link', { name: 'Register' });
        this.lnkLogin = page.getByRole('link', { name: 'Login' });
        this.txtSearch = page.getByRole('textbox', { name: 'Search' });
        this.lnkShoppingCart = page.getByRole('link', { name: /Shopping Cart/ }).first();
        this.lnkMacBook = page.getByRole('link', { name: 'MacBook' }).first();
    }

    /**
     * Opens the My Account dropdown menu
     */
    async clickMyAccount(): Promise<void> {
        await this.lnkMyAccount.click();
    }

    /**
     * Verifies authenticated account navigation is available
     * @returns Promise<boolean> - true if the Logout option is visible
     */
    async isAuthenticatedAccountNavigationVisible(): Promise<boolean> {
        await this.lnkMyAccount.click();
        return await this.page.getByRole('link', { name: 'Logout', exact: true }).first().isVisible();
    }

    /**
     * Verifies the homepage is displayed
     * @returns Promise<boolean> - true if the Featured section is visible
     */
    async isHomePageExists(): Promise<boolean> {
        return await this.page.getByRole('heading', { name: 'Featured', exact: true }).isVisible();
    }

    /**
     * Verifies the search results page contains the requested product
     * @param productName - Expected product name
     * @returns Promise<boolean> - true if the search result is displayed
     */
    async isProductSearchResultsVisible(productName: string): Promise<boolean> {
        return this.page.url().includes('route=product/search')
            && await this.page.getByRole('link', { name: productName, exact: true }).last().isVisible();
    }

    /**
     * Clicks the Register link in the My Account dropdown
     * @returns Promise<RegisterPage> - Instance of the Register page
     */
    async clickRegister(): Promise<RegisterPage> {
        await this.lnkRegister.click();
        await this.page.getByRole('heading', { name: 'Register Account', exact: true }).waitFor({ state: 'visible' });
        return new RegisterPage(this.page);
    }

    /**
     * Clicks the Login link in the My Account dropdown
     * @returns Promise<LoginPage> - Instance of the Login page
     */
    async clickLogin(): Promise<LoginPage> {
        await this.lnkLogin.click();
        return new LoginPage(this.page);
    }

    /**
     * Enters a search term in the search field and submits by pressing Enter
     * @param searchTerm - The product name to search for
     */
    async enterSearchTerm(searchTerm: string): Promise<void> {
        await this.txtSearch.fill(searchTerm);
        await this.txtSearch.press('Enter');
        await this.page.waitForURL(/route=product\/search/);
    }

    /**
     * Clicks the Shopping Cart link
     * @returns Promise<CartPage> - Instance of the Cart page
     */
    async clickShoppingCart(): Promise<CartPage> {
        await this.lnkShoppingCart.click();
        return new CartPage(this.page);
    }

    /**
     * Clicks the MacBook product link
     * @returns Promise<ProductPage> - Instance of the Product page
     */
    async clickMacBook(): Promise<ProductPage> {
        await this.lnkMacBook.click();
        await this.page.getByRole('heading', { name: 'MacBook', exact: true }).waitFor({ state: 'visible' });
        return new ProductPage(this.page);
    }
}
