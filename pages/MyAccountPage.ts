import { Page, Locator } from '@playwright/test';
import { LogoutPage } from './LogoutPage';

export class MyAccountPage {
    private readonly page: Page;

    // Locators
    private readonly lnkLogout: Locator;

    constructor(page: Page) {
        this.page = page;

        // Initialize locators with CSS selectors
        this.lnkLogout = page.locator('#column-right').getByRole('link', { name: 'Logout', exact: true });
    }

    /**
     * Verifies the My Account page is displayed
     * @returns Promise<boolean> - true if the My Account page is visible
     */
    async isMyAccountPageExists(): Promise<boolean> {
        return await this.page.getByRole('heading', { name: 'My Account', exact: true }).first().isVisible();
    }

    /**
     * Clicks the Logout link
     * @returns Promise<LogoutPage> - Instance of the Logout page
     */
    async clickLogout(): Promise<LogoutPage> {
        await this.lnkLogout.click();
        return new LogoutPage(this.page);
    }
}
