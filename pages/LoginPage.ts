import { Page, Locator } from '@playwright/test';
import { MyAccountPage } from './MyAccountPage';

export class LoginPage {
    private readonly page: Page;

    // Locators
    private readonly txtEmail: Locator;
    private readonly txtPassword: Locator;
    private readonly btnLogin: Locator;
    private readonly loginWarning: Locator;

    constructor(page: Page) {
        this.page = page;

        // Initialize locators with CSS selectors
        this.txtEmail = page.getByRole('textbox', { name: 'E-Mail Address' });
        this.txtPassword = page.getByRole('textbox', { name: 'Password' });
        this.btnLogin = page.getByRole('button', { name: 'Login' });
        this.loginWarning = page.locator('.alert-danger');
    }

    /**
     * Enters the email address
     * @param email - Customer email address
     */
    async enterEmail(email: string): Promise<void> {
        await this.txtEmail.fill(email);
    }

    /**
     * Enters the password
     * @param password - Customer password
     */
    async enterPassword(password: string): Promise<void> {
        await this.txtPassword.fill(password);
    }

    /**
     * Clicks the Login button to submit the login form
     * @returns Promise<MyAccountPage> - Instance of the My Account page
     */
    async clickLogin(): Promise<MyAccountPage> {
        await this.btnLogin.click();
        return new MyAccountPage(this.page);
    }

    /**
     * Performs login with email and password
     * @param email - Customer email address
     * @param password - Customer password
     * @returns Promise<MyAccountPage> - Instance of the My Account page
     */
    async login(email: string, password: string): Promise<MyAccountPage> {
        await this.enterEmail(email);
        await this.enterPassword(password);
        await this.clickLogin();
        return new MyAccountPage(this.page);
    }

    /**
     * Verifies the login warning message is displayed
     * @returns Promise<boolean> - true if the warning message is visible
     */
    async isLoginWarningVisible(): Promise<boolean> {
        try {
            return await this.loginWarning.isVisible();
        } catch (error) {
            console.log(`Error checking login warning message: ${error}`);
            return false;
        }
    }

    /**
     * Gets the login warning message
     * @returns Promise<string> - The warning message text
     */
    async getLoginWarningText(): Promise<string> {
        return (await this.loginWarning.textContent())?.trim() ?? '';
    }

    /**
     * Verifies the login form remains displayed
     * @returns Promise<boolean> - true if the email and password fields are visible
     */
    async isLoginFormVisible(): Promise<boolean> {
        return await this.txtEmail.isVisible() && await this.txtPassword.isVisible();
    }

    /**
     * Verifies the login page is displayed
     * @returns Promise<boolean> - true if the login form is visible
     */
    async isLoginPageExists(): Promise<boolean> {
        return this.page.url().includes('route=account/login') && await this.isLoginFormVisible();
    }
}
