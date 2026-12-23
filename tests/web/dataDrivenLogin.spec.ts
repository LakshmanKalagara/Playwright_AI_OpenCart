/**
 * Test Case: Login Flow (Data Driven using External File)
 *
 * Tags: @master @datadriven @web
 *
 * Steps:
 * 1) Load test data from external file
 * 2) For each data row, open the OpenCart login page
 * 3) Enter the email and password
 * 4) If a value is blank/whitespace, leave that field empty
 * 5) Submit the login form
 * 6) Validate the result based on expected value
 */

import { test, expect } from '../../fixtures/pageFixtures';
import { DataProvider } from '../../utils/DataReader';

interface LoginTestData {
    testName: string;
    email?: string | null;
    password?: string | null;
    expected: 'success' | 'failure';
}

const loginData: LoginTestData[] = DataProvider.readJson('./testdata/opencart_logindata.json');

loginData.forEach((row: LoginTestData, index: number) => {
    test(`Data Driven Login: ${row.testName} [${index}] @master @datadriven @web`, async ({ homePage, loginPage, myAccountPage }) => {
        const email = row.expected === 'success'
            ? process.env.APP_EMAIL?.trim() ?? ''
            : row.email?.trim() ?? '';
        const password = row.expected === 'success'
            ? process.env.APP_PASSWORD?.trim() ?? ''
            : row.password?.trim() ?? '';

        if (row.expected === 'success' && (!email || !password)) {
            throw new Error('APP_EMAIL and APP_PASSWORD must be configured in .env for the successful login case.');
        }

        await test.step('1) Open the OpenCart login page', async () => {
            await homePage.clickMyAccount();
            await homePage.clickLogin();
        });

        await test.step('2) Enter the email and password', async () => {
            if (email !== '') {
                await loginPage.enterEmail(email);
            }
            if (password !== '') {
                await loginPage.enterPassword(password);
            }
        });

        await test.step('3) Submit the login form', async () => {
            await loginPage.clickLogin();
        });

        await test.step('4) Validate the result based on expected value', async () => {
            if (row.expected === 'success') {
                await expect.poll(() => myAccountPage.isMyAccountPageExists()).toBeTruthy();
            } else {
                if (email === '' || password === '') {
                    await expect.poll(async () =>
                        await loginPage.isLoginFormVisible() || await loginPage.isLoginWarningVisible()
                    ).toBeTruthy();
                } else {
                    await expect.poll(() => loginPage.getLoginWarningText())
                        .toMatch(/^Warning: (No match for E-Mail Address and\/or Password\.|Your account has exceeded allowed number of login attempts\.)/);
                }
            }
        });
    });
});

console.log('✅ Data Driven Login tests completed successfully!');
