import { Page, Locator } from '@playwright/test';
import { HomePage } from './HomePage';

export class LogoutPage {
    private readonly page: Page;

    // Locators
    private readonly lnkContinue: Locator;

    constructor(page: Page) {
        this.page = page;

        // Initialize locators with CSS selectors
        this.lnkContinue = page.getByRole('link', { name: 'Continue', exact: true });
    }

    /**
     * Verifies the logout confirmation page is displayed
     * @returns Promise<boolean> - true if the logout page is visible
     */
    async isLogoutPageExists(): Promise<boolean> {
        try {
            await this.page.getByRole('heading', { name: 'Account Logout', exact: true }).waitFor({
                state: 'visible',
                timeout: 15000
            });
            return true;
        } catch (error) {
            console.log(`Error checking logout page: ${error}`);
            return false;
        }
    }

    /**
     * Clicks the Continue link on the logout page
     * @returns Promise<HomePage> - Instance of the Home page
     */
    async clickContinue(): Promise<HomePage> {
        await this.lnkContinue.click();
        return new HomePage(this.page);
    }
}
