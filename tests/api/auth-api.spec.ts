import { expect, test } from '@playwright/test';
import dotenv from 'dotenv';
import { Routes } from '../../api/endpoints/routes';
import { RandomDataUtil } from '../../utils/dataGenerator';

const envFile: NodeJS.ProcessEnv = {};
dotenv.config({ processEnv: envFile });

test.describe('Authentication API Tests', () => {
    // ---------------------------------------------------------
    // Configuration
    // ---------------------------------------------------------

    const BASE_URL = process.env.API_BASE_URL || Routes.BASE_URL;

    // ---------------------------------------------------------
    // POST - Authentication
    // ---------------------------------------------------------

    test('POST - Successful login @master @sanity @api', async ({ request }) => {
        const username = process.env.API_USERNAME ?? envFile.USERNAME ?? process.env.USERNAME;
        const password = process.env.API_PASSWORD ?? envFile.PASSWORD ?? process.env.PASSWORD;

        if (!username || !password) {
            throw new Error('USERNAME and PASSWORD must be configured in .env for the successful login test.');
        }

        const response = await request.post(`${BASE_URL}${Routes.AUTH_LOGIN}`, {
            data: { username, password }
        });

        expect(response.status(), 'successful login should return HTTP 201').toBe(201);

        const responseBody = await response.json() as { token?: string };
        expect(responseBody.token, 'login response should contain a token string').toEqual(expect.any(String));
        expect(responseBody.token?.length, 'login token should not be empty').toBeGreaterThan(0);
    });

    test('POST - Invalid login @master @regression @api', async ({ request }) => {
        const credentials = RandomDataUtil.generateInvalidLoginPayload();
        credentials.username = `invalid-${credentials.username}`;

        const response = await request.post(`${BASE_URL}${Routes.AUTH_LOGIN}`, {
            data: credentials
        });

        expect(response.status(), 'invalid login should return HTTP 401').toBe(401);

        const responseBody = await response.text();
        expect(responseBody, 'invalid login should return the documented error').toBe(
            'username or password is incorrect'
        );
    });
});
