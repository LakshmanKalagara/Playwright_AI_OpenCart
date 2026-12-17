import { Locator, Page } from '@playwright/test';

export class AdminCustomerPage {
    private readonly page: Page;
    private readonly usernameInput: Locator;
    private readonly passwordInput: Locator;
    private readonly loginButton: Locator;
    private readonly customerMenuToggle: Locator;
    private readonly customerMenuLink: Locator;
    private readonly emailFilter: Locator;
    private readonly filterButton: Locator;
    private readonly firstNameInput: Locator;
    private readonly lastNameInput: Locator;
    private readonly customerEmailInput: Locator;
    private readonly statusCheckbox: Locator;

    constructor(page: Page) {
        this.page = page;
        this.usernameInput = page.locator('#input-username');
        this.passwordInput = page.locator('#input-password');
        this.loginButton = page.getByRole('button', { name: 'Login' });
        this.customerMenuToggle = page.locator('#menu a[href="#collapse-6"]');
        this.customerMenuLink = page.locator('#menu a[href*="route=customer/customer&"]');
        this.emailFilter = page.locator('#input-email');
        this.filterButton = page.locator('#button-filter');
        this.firstNameInput = page.locator('#input-firstname');
        this.lastNameInput = page.locator('#input-lastname');
        this.customerEmailInput = page.locator('#input-email');
        this.statusCheckbox = page.locator('#input-status');
    }

    async login(username: string, password: string): Promise<void> {
        const adminUrl = new URL('admin/index.php', this.page.url()).toString();
        await this.page.goto(adminUrl);
        await this.usernameInput.fill(username);
        await this.passwordInput.fill(password);
        await this.loginButton.click();
        await this.page.waitForURL(
            (url) => url.searchParams.get('route') === 'common/dashboard',
            { waitUntil: 'domcontentloaded' }
        );
    }

    async openCustomers(): Promise<void> {
        await this.customerMenuToggle.click();
        await this.customerMenuLink.click();
        await this.page.waitForURL(
            (url) => url.searchParams.get('route') === 'customer/customer',
            { waitUntil: 'domcontentloaded' }
        );
    }

    async searchCustomerByEmail(email: string): Promise<void> {
        await this.emailFilter.fill(email);
        await this.filterButton.click();
    }

    getCustomerRow(email: string): Locator {
        return this.page.locator('table tbody tr').filter({ hasText: email });
    }

    async openCustomerDetails(email: string): Promise<void> {
        await this.getCustomerRow(email).locator('a[title="Edit"]').click();
        await this.page.waitForURL(
            (url) => url.searchParams.get('route') === 'customer/customer.form',
            { waitUntil: 'domcontentloaded' }
        );
    }

    async getCustomerDetails(): Promise<{
        firstName: string;
        lastName: string;
        email: string;
        enabled: boolean;
    }> {
        return {
            firstName: await this.firstNameInput.inputValue(),
            lastName: await this.lastNameInput.inputValue(),
            email: await this.customerEmailInput.inputValue(),
            enabled: await this.statusCheckbox.isChecked()
        };
    }
}
