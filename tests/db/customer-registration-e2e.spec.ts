import { expect, test } from '../../fixtures/pageFixtures';
import dotenv from 'dotenv';
import { RandomDataUtil } from '../../utils/dataGenerator';
import { executeQuery } from '../../utils/dbClient';

dotenv.config();
test.use({ video: 'off', screenshot: 'off', trace: 'off' });

interface CustomerColumn {
    Field: string;
}

interface CustomerRecord {
    firstname: string;
    lastname: string;
    email: string;
    status: number;
    date_added?: string | Date | null;
}

test('Register customer and verify Admin and database records @master @end-to-end @db', async ({
    page,
    homePage,
    registerPage,
    adminCustomerPage
}) => {
    const firstName = RandomDataUtil.getFirstName();
    const lastName = RandomDataUtil.getLastName();
    const generatedEmail = RandomDataUtil.getEmail();
    const email = generatedEmail.replace('@', `.${Date.now()}@`).toLowerCase();
    const telephone = RandomDataUtil.getPhoneNumber();
    const password = RandomDataUtil.getPassword();
    const passwordConfirmation = password;
    const expectedStatus = 1;
    let registrationSucceeded = false;

    try {
        await test.step('Register a unique customer through the storefront', async () => {
            expect(await homePage.isHomePageExists(), 'storefront home page should be displayed').toBeTruthy();

            await homePage.clickMyAccount();
            await homePage.clickRegister();
            expect(await registerPage.isRegistrationPageExists(), 'customer registration page should be displayed')
                .toBeTruthy();

            await registerPage.enterFirstName(firstName);
            await registerPage.enterLastName(lastName);
            await registerPage.enterEmail(email);
            await registerPage.enterTelephoneIfPresent(telephone);
            await registerPage.enterPassword(password);
            await registerPage.enterPasswordConfirmationIfPresent(passwordConfirmation);
            await registerPage.acceptPrivacyPolicy();
            await registerPage.clickContinue();

            await expect.poll(() => registerPage.isRegistrationSuccessMessageVisible(), {
                timeout: 15000,
                message: 'registration should display the account-created confirmation'
            }).toBeTruthy();
            registrationSucceeded = true;
        });

        await test.step('Find and verify the customer in the Admin Portal', async () => {
            const adminUsername = process.env.ADMIN_USERNAME;
            const adminPassword = process.env.ADMIN_PASSWORD;
            if (!adminUsername || !adminPassword) {
                throw new Error('ADMIN_USERNAME and ADMIN_PASSWORD must be configured in .env.');
            }

            await adminCustomerPage.login(adminUsername, adminPassword);
            await adminCustomerPage.openCustomers();
            await adminCustomerPage.searchCustomerByEmail(email);

            const customerRow = adminCustomerPage.getCustomerRow(email);
            await expect(customerRow, 'Admin search should return exactly one customer').toHaveCount(1);
            await expect(customerRow, 'Admin result should show the registered first name').toContainText(firstName);
            await expect(customerRow, 'Admin result should show the registered last name').toContainText(lastName);
            await expect(customerRow, 'Admin result should show the registered email').toContainText(email);

            await adminCustomerPage.openCustomerDetails(email);
            const customerDetails = await adminCustomerPage.getCustomerDetails();
            expect(customerDetails.firstName, 'Admin first name should match the registered customer').toBe(firstName);
            expect(customerDetails.lastName, 'Admin last name should match the registered customer').toBe(lastName);
            expect(customerDetails.email, 'Admin email should match the registered customer').toBe(email);
            expect(customerDetails.enabled, 'newly registered customer should be enabled in Admin').toBe(true);
        });

        await test.step('Verify the registered customer in MySQL', async () => {
            const columns = await executeQuery('SHOW COLUMNS FROM oc_customer') as CustomerColumn[];
            const hasDateAdded = columns.some((column) => column.Field === 'date_added');
            const selectedColumns = ['firstname', 'lastname', 'email', 'status'];
            if (hasDateAdded) {
                selectedColumns.push('date_added');
            }

            const rows = await executeQuery(
                `SELECT ${selectedColumns.join(', ')} FROM oc_customer WHERE email = ?`,
                [email]
            ) as CustomerRecord[];

            expect(rows, 'database should contain exactly one matching customer').toHaveLength(1);
            const customer = rows[0];
            expect(customer.firstname, 'database first name should match the registered customer').toBe(firstName);
            expect(customer.lastname, 'database last name should match the registered customer').toBe(lastName);
            expect(customer.email, 'database email should match the registered customer').toBe(email);
            expect(Number(customer.status), 'database status should match the enabled registration status')
                .toBe(expectedStatus);

            if (hasDateAdded) {
                expect(customer.date_added, 'date_added should be populated when the column exists').toBeTruthy();
                const dateAddedTimestamp = customer.date_added instanceof Date
                    ? customer.date_added.getTime()
                    : Date.parse(customer.date_added as string);
                expect(Number.isNaN(dateAddedTimestamp), 'date_added should contain a valid date').toBeFalsy();
            }
        });
    } finally {
        if (registrationSucceeded) {
            const cleanupResult = await executeQuery(
                'DELETE FROM oc_customer WHERE email = ?',
                [email]
            ) as { affectedRows: number };
            expect(cleanupResult.affectedRows, 'cleanup should remove the generated customer record').toBe(1);
        }
    }
});
