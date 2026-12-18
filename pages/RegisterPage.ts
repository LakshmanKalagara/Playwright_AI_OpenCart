import { Page, Locator } from '@playwright/test';

export class RegisterPage {
    private readonly page: Page;

    // Locators
    private readonly txtFirstName: Locator;
    private readonly txtLastName: Locator;
    private readonly txtEmail: Locator;
    private readonly txtTelephone: Locator;
    private readonly txtPassword: Locator;
    private readonly txtPasswordConfirmation: Locator;
    private readonly chkPrivacyPolicy: Locator;
    private readonly btnContinue: Locator;

    constructor(page: Page) {
        this.page = page;

        // Initialize locators with CSS selectors
        this.txtFirstName = page.getByPlaceholder('First Name');
        this.txtLastName = page.getByPlaceholder('Last Name');
        this.txtEmail = page.getByPlaceholder('E-Mail');
        this.txtTelephone = page.locator('input[name="telephone"]');
        this.txtPassword = page.locator('input[name="password"]');
        this.txtPasswordConfirmation = page.locator('input[name="confirm"]');
        this.chkPrivacyPolicy = page.locator('input[name="agree"]');
        this.btnContinue = page.getByRole('button', { name: 'Continue' });
    }

    /**
     * Enters the first name
     * @param firstName - Customer first name
     */
    async enterFirstName(firstName: string): Promise<void> {
        await this.txtFirstName.fill(firstName);
    }

    /**
     * Enters the last name
     * @param lastName - Customer last name
     */
    async enterLastName(lastName: string): Promise<void> {
        await this.txtLastName.fill(lastName);
    }

    /**
     * Enters the email address
     * @param email - Customer email address
     */
    async enterEmail(email: string): Promise<void> {
        await this.txtEmail.fill(email);
    }

    async enterTelephoneIfPresent(telephone: string): Promise<void> {
        if (await this.txtTelephone.isVisible()) {
            await this.txtTelephone.fill(telephone);
        }
    }

    /**
     * Enters the password
     * @param password - Customer password
     */
    async enterPassword(password: string): Promise<void> {
        await this.txtPassword.fill(password);
    }

    async enterPasswordConfirmationIfPresent(passwordConfirmation: string): Promise<void> {
        if (await this.txtPasswordConfirmation.isVisible()) {
            await this.txtPasswordConfirmation.fill(passwordConfirmation);
        }
    }

    /**
     * Accepts the Privacy Policy by checking the checkbox
     */
    async acceptPrivacyPolicy(): Promise<void> {
        await this.chkPrivacyPolicy.check();
    }

    /**
     * Clicks the Continue button to submit the registration form
     * @returns Promise<RegisterPage> - Instance of the Register page (stays on same page or navigates to success)
     */
    async clickContinue(): Promise<void> {
        await this.btnContinue.click();
    }

    /**
     * Verifies the registration page is displayed
     * @returns Promise<boolean> - true if the Register Account heading is visible
     */
    async isRegistrationPageExists(): Promise<boolean> {
        return await this.page.getByRole('heading', { name: 'Register Account', exact: true }).isVisible();
    }

    /**
     * Verifies the registration success message is displayed
     * @returns Promise<boolean> - true if the success message is visible
     */
    async isRegistrationSuccessMessageVisible(): Promise<boolean> {
        try {
            return await this.page.getByRole('heading', { name: 'Your Account Has Been Created!' }).isVisible();
        } catch (error) {
            console.log(`Error checking registration success message: ${error}`);
            return false;
        }
    }
}
