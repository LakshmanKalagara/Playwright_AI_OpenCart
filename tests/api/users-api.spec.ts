import Ajv from 'ajv';
import { expect, test } from '@playwright/test';
import dotenv from 'dotenv';
import { Routes } from '../../api/endpoints/routes';
import { DataProvider } from '../../utils/DataReader';
import { RandomDataUtil } from '../../utils/dataGenerator';

dotenv.config();

interface User {
    id: number;
    username: string;
    email: string;
    [key: string]: unknown;
}

test.describe('Users API Tests', () => {
    // ---------------------------------------------------------
    // Configuration
    // ---------------------------------------------------------

    const BASE_URL = process.env.API_BASE_URL || Routes.BASE_URL;
    const USER_ID = Number(process.env.USER_ID);
    const LIMIT = Number(process.env.LIMIT);

    // ---------------------------------------------------------
    // GET - Users
    // ---------------------------------------------------------

    test('GET - All users @master @sanity @api', async ({ request }) => {
        const response = await request.get(`${BASE_URL}${Routes.GET_ALL_USERS}`);
        expect(response.status(), 'user list should return HTTP 200').toBe(200);

        const users = await response.json() as User[];
        expect(Array.isArray(users), 'user response should be an array').toBeTruthy();
        expect(users.length, 'user list should not be empty').toBeGreaterThan(0);
    });

    test('GET - User by ID @master @sanity @api', async ({ request }) => {
        expect(Number.isInteger(USER_ID) && USER_ID > 0, 'USER_ID must be configured in .env').toBeTruthy();
        const route = Routes.GET_USER_BY_ID.replace('{id}', String(USER_ID));
        const response = await request.get(`${BASE_URL}${route}`);
        expect(response.status(), 'user lookup should return HTTP 200').toBe(200);

        const user = await response.json() as User;
        expect(user.id, 'returned user id should match the requested id').toBe(USER_ID);
    });

    test('GET - Users with limit @master @regression @api', async ({ request }) => {
        expect(Number.isInteger(LIMIT) && LIMIT > 0, 'LIMIT must be configured in .env').toBeTruthy();
        const route = Routes.GET_USERS_WITH_LIMIT.replace('{limit}', String(LIMIT));
        const response = await request.get(`${BASE_URL}${route}`);
        expect(response.status(), 'limited user list should return HTTP 200').toBe(200);

        const users = await response.json() as User[];
        expect(Array.isArray(users), 'limited user response should be an array').toBeTruthy();
        expect(users.length, 'user count should match LIMIT').toBe(LIMIT);
    });

    test('GET - Users sorted ascending @master @regression @api', async ({ request }) => {
        const route = Routes.GET_USERS_SORTED.replace('{order}', 'asc');
        const response = await request.get(`${BASE_URL}${route}`);
        expect(response.status(), 'ascending user sort should return HTTP 200').toBe(200);

        const users = await response.json() as User[];
        const ids = users.map((user) => user.id);
        expect(ids, 'user IDs should be in ascending order').toEqual([...ids].sort((a, b) => a - b));
    });

    test('GET - Users sorted descending @master @regression @api', async ({ request }) => {
        const route = Routes.GET_USERS_SORTED.replace('{order}', 'desc');
        const response = await request.get(`${BASE_URL}${route}`);
        expect(response.status(), 'descending user sort should return HTTP 200').toBe(200);

        const users = await response.json() as User[];
        const ids = users.map((user) => user.id);
        expect(ids, 'user IDs should be in descending order').toEqual([...ids].sort((a, b) => b - a));
    });

    // ---------------------------------------------------------
    // POST - Create User
    // ---------------------------------------------------------

    test('POST - Create user @master @regression @api', async ({ request }) => {
        const payload = RandomDataUtil.generateUserPayload();
        const response = await request.post(`${BASE_URL}${Routes.CREATE_USER}`, { data: payload });
        expect(response.status(), 'user creation should return HTTP 201').toBe(201);

        const created = await response.json() as User;
        expect(typeof created.id, 'created user should include an id').toBe('number');
        expect(created.id, 'created user id should be positive').toBeGreaterThan(0);
    });

    // ---------------------------------------------------------
    // PUT - Update User
    // ---------------------------------------------------------

    test('PUT - Update user @master @regression @api', async ({ request }) => {
        expect(Number.isInteger(USER_ID) && USER_ID > 0, 'USER_ID must be configured in .env').toBeTruthy();
        const route = Routes.UPDATE_USER.replace('{id}', String(USER_ID));
        const payload = RandomDataUtil.generateUserUpdatePayload();
        const response = await request.put(`${BASE_URL}${route}`, { data: payload });
        expect(response.status(), 'user update should return HTTP 200').toBe(200);

        const updated = await response.json() as User;
        expect(updated, 'user response should include the updated values').toMatchObject(payload);
    });

    // ---------------------------------------------------------
    // DELETE - User
    // ---------------------------------------------------------

    test('DELETE - User @master @regression @api', async ({ request }) => {
        expect(Number.isInteger(USER_ID) && USER_ID > 0, 'USER_ID must be configured in .env').toBeTruthy();
        const route = Routes.DELETE_USER.replace('{id}', String(USER_ID));
        const response = await request.delete(`${BASE_URL}${route}`);
        expect(response.status(), 'user deletion should return HTTP 200').toBe(200);

        const deleted = await response.json() as { id?: number };
        expect(deleted.id, 'delete response should identify the deleted user').toBe(USER_ID);
    });

    // ---------------------------------------------------------
    // Schema Validation
    // ---------------------------------------------------------

    test('GET - User response schema @master @sanity @api', async ({ request }) => {
        expect(Number.isInteger(USER_ID) && USER_ID > 0, 'USER_ID must be configured in .env').toBeTruthy();
        const route = Routes.GET_USER_BY_ID.replace('{id}', String(USER_ID));
        const response = await request.get(`${BASE_URL}${route}`);
        expect(response.status(), 'schema user lookup should return HTTP 200').toBe(200);

        const user = await response.json() as User;
        const schema = DataProvider.readJson('./api/schemas/user_api_schema.json');
        const ajv = new Ajv({ allErrors: true });
        const validate = ajv.compile(schema);
        const isValid = validate(user);
        expect(isValid, `user schema validation failed: ${ajv.errorsText(validate.errors)}`).toBeTruthy();
    });

    // ---------------------------------------------------------
    // End-to-End User CRUD Workflow
    // ---------------------------------------------------------

    test.describe.serial('User CRUD Workflow', () => {
        test('POST, PUT, DELETE - User workflow @master @end-to-end @api', async ({ request }) => {
            const createPayload = RandomDataUtil.generateUserPayload();
            const createResponse = await request.post(`${BASE_URL}${Routes.CREATE_USER}`, { data: createPayload });
            expect(createResponse.status(), 'workflow user creation should return HTTP 201').toBe(201);

            const created = await createResponse.json() as User;
            expect(typeof created.id, 'workflow should capture the created user id').toBe('number');

            const updateRoute = Routes.UPDATE_USER.replace('{id}', String(created.id));
            const updatePayload = RandomDataUtil.generateUserUpdatePayload();
            const updateResponse = await request.put(`${BASE_URL}${updateRoute}`, { data: updatePayload });
            expect(updateResponse.status(), 'workflow user update should return HTTP 200').toBe(200);

            const updated = await updateResponse.json() as User;
            expect(updated, 'workflow response should contain the updated user fields').toMatchObject(updatePayload);

            const deleteRoute = Routes.DELETE_USER.replace('{id}', String(created.id));
            const deleteResponse = await request.delete(`${BASE_URL}${deleteRoute}`);
            expect(deleteResponse.status(), 'workflow user deletion should return HTTP 200').toBe(200);

        });
    });
});
