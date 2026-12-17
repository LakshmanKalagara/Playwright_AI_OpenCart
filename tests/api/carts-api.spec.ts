import Ajv from 'ajv';
import { expect, test } from '@playwright/test';
import dotenv from 'dotenv';
import { Routes } from '../../api/endpoints/routes';
import { DataProvider } from '../../utils/DataReader';
import { RandomDataUtil } from '../../utils/dataGenerator';

dotenv.config();

interface CartProduct {
    productId: number;
    quantity: number;
}

interface Cart {
    id: number;
    userId: number;
    date: string;
    products: CartProduct[];
}

test.describe('Carts API Tests', () => {
    // ---------------------------------------------------------
    // Configuration
    // ---------------------------------------------------------

    const BASE_URL = process.env.API_BASE_URL || Routes.BASE_URL;
    const USER_ID = Number(process.env.USER_ID);
    const CART_ID = Number(process.env.CART_ID);
    const LIMIT = Number(process.env.LIMIT);
    const START_DATE = process.env.START_DATE;
    const END_DATE = process.env.END_DATE;

    // ---------------------------------------------------------
    // GET - Carts
    // ---------------------------------------------------------

    test('GET - All carts @master @sanity @api', async ({ request }) => {
        const response = await request.get(`${BASE_URL}${Routes.GET_ALL_CARTS}`);
        expect(response.status(), 'cart list should return HTTP 200').toBe(200);

        const carts = await response.json() as Cart[];
        expect(Array.isArray(carts), 'cart response should be an array').toBeTruthy();
        expect(carts.length, 'cart list should not be empty').toBeGreaterThan(0);
    });

    test('GET - Cart by ID @master @sanity @api', async ({ request }) => {
        expect(Number.isInteger(CART_ID) && CART_ID > 0, 'CART_ID must be configured in .env').toBeTruthy();
        const route = Routes.GET_CART_BY_ID.replace('{id}', String(CART_ID));
        const response = await request.get(`${BASE_URL}${route}`);
        expect(response.status(), 'cart lookup should return HTTP 200').toBe(200);

        const cart = await response.json() as Cart;
        expect(cart.id, 'returned cart id should match the requested id').toBe(CART_ID);
    });

    test('GET - Carts by date range @master @regression @api', async ({ request }) => {
        if (!START_DATE || !END_DATE) {
            throw new Error('START_DATE and END_DATE must be configured in .env for the cart date-range test.');
        }

        const route = Routes.GET_CARTS_BY_DATE_RANGE
            .replace('{startdate}', encodeURIComponent(START_DATE))
            .replace('{enddate}', encodeURIComponent(END_DATE));
        const response = await request.get(`${BASE_URL}${route}`);
        expect(response.status(), 'date-filtered cart list should return HTTP 200').toBe(200);

        const carts = await response.json() as Cart[];
        expect(Array.isArray(carts), 'date-filtered cart response should be an array').toBeTruthy();
        const start = Date.parse(`${START_DATE}T00:00:00.000Z`);
        const end = Date.parse(`${END_DATE}T23:59:59.999Z`);
        expect(Number.isFinite(start) && Number.isFinite(end), 'configured cart dates should be valid').toBeTruthy();
        carts.forEach((cart) => {
            const cartDate = Date.parse(cart.date);
            expect(cartDate, 'cart date should be on or after START_DATE').toBeGreaterThanOrEqual(start);
            expect(cartDate, 'cart date should be on or before END_DATE').toBeLessThanOrEqual(end);
        });
    });

    test('GET - Carts by user @master @regression @api', async ({ request }) => {
        expect(Number.isInteger(USER_ID) && USER_ID > 0, 'USER_ID must be configured in .env').toBeTruthy();
        const route = Routes.GET_USER_CART.replace('{userId}', String(USER_ID));
        const response = await request.get(`${BASE_URL}${route}`);
        expect(response.status(), 'user cart lookup should return HTTP 200').toBe(200);

        const carts = await response.json() as Cart[];
        expect(Array.isArray(carts), 'user cart response should be an array').toBeTruthy();
        carts.forEach((cart) => {
            expect(cart.userId, 'each cart should belong to the requested user').toBe(USER_ID);
        });
    });

    test('GET - Carts with limit @master @regression @api', async ({ request }) => {
        expect(Number.isInteger(LIMIT) && LIMIT > 0, 'LIMIT must be configured in .env').toBeTruthy();
        const route = Routes.GET_CARTS_WITH_LIMIT.replace('{limit}', String(LIMIT));
        const response = await request.get(`${BASE_URL}${route}`);
        expect(response.status(), 'limited cart list should return HTTP 200').toBe(200);

        const carts = await response.json() as Cart[];
        expect(Array.isArray(carts), 'limited cart response should be an array').toBeTruthy();
        expect(carts.length, 'cart count should match LIMIT').toBe(LIMIT);
    });

    test('GET - Carts sorted ascending @master @regression @api', async ({ request }) => {
        const route = Routes.GET_CARTS_SORTED.replace('{order}', 'asc');
        const response = await request.get(`${BASE_URL}${route}`);
        expect(response.status(), 'ascending cart sort should return HTTP 200').toBe(200);

        const carts = await response.json() as Cart[];
        const ids = carts.map((cart) => cart.id);
        expect(ids, 'cart IDs should be in ascending order').toEqual([...ids].sort((a, b) => a - b));
    });

    test('GET - Carts sorted descending @master @regression @api', async ({ request }) => {
        const route = Routes.GET_CARTS_SORTED.replace('{order}', 'desc');
        const response = await request.get(`${BASE_URL}${route}`);
        expect(response.status(), 'descending cart sort should return HTTP 200').toBe(200);

        const carts = await response.json() as Cart[];
        const ids = carts.map((cart) => cart.id);
        expect(ids, 'cart IDs should be in descending order').toEqual([...ids].sort((a, b) => b - a));
    });

    // ---------------------------------------------------------
    // POST - Create Cart
    // ---------------------------------------------------------

    test('POST - Create cart @master @regression @api', async ({ request }) => {
        expect(Number.isInteger(USER_ID) && USER_ID > 0, 'USER_ID must be configured in .env').toBeTruthy();
        const payload = RandomDataUtil.generateCartPayload(USER_ID);
        const response = await request.post(`${BASE_URL}${Routes.CREATE_CART}`, { data: payload });
        expect(response.status(), 'cart creation should return HTTP 201').toBe(201);

        const created = await response.json() as Cart;
        expect(typeof created.id, 'created cart should include an id').toBe('number');
        expect(created.id, 'created cart id should be positive').toBeGreaterThan(0);
        expect(created.userId, 'created cart should preserve the submitted user id').toBe(USER_ID);
        expect(created.products, 'created cart should preserve the submitted products').toEqual(payload.products);
    });

    // ---------------------------------------------------------
    // PUT - Update Cart
    // ---------------------------------------------------------

    test('PUT - Update cart @master @regression @api', async ({ request }) => {
        expect(Number.isInteger(CART_ID) && CART_ID > 0, 'CART_ID must be configured in .env').toBeTruthy();
        const lookupRoute = Routes.GET_CART_BY_ID.replace('{id}', String(CART_ID));
        const existingResponse = await request.get(`${BASE_URL}${lookupRoute}`);
        expect(existingResponse.status(), 'cart update setup should return HTTP 200').toBe(200);
        const existing = await existingResponse.json() as Cart;

        const payload = RandomDataUtil.generateUpdatedCartPayload(existing.userId);
        if (existing.products.length > 0) {
            payload.products[0].productId = existing.products[0].productId;
            payload.products[0].quantity = existing.products[0].quantity + 1;
        }

        const updateRoute = Routes.UPDATE_CART.replace('{id}', String(CART_ID));
        const response = await request.put(`${BASE_URL}${updateRoute}`, { data: payload });
        expect(response.status(), 'cart update should return HTTP 200').toBe(200);

        const updated = await response.json() as Cart;
        expect(updated.id, 'updated cart id should match the requested id').toBe(CART_ID);
        expect(updated.userId, 'updated cart should preserve its user id').toBe(payload.userId);
        expect(updated.products, 'updated cart should contain the requested product quantity').toEqual(payload.products);
        if (existing.products.length > 0) {
            expect(updated.products[0].quantity, 'at least one product quantity should change')
                .not.toBe(existing.products[0].quantity);
        }
    });

    // ---------------------------------------------------------
    // DELETE - Cart
    // ---------------------------------------------------------

    test('DELETE - Cart @master @regression @api', async ({ request }) => {
        expect(Number.isInteger(CART_ID) && CART_ID > 0, 'CART_ID must be configured in .env').toBeTruthy();
        const route = Routes.DELETE_CART.replace('{id}', String(CART_ID));
        const response = await request.delete(`${BASE_URL}${route}`);
        expect(response.status(), 'cart deletion should return HTTP 200').toBe(200);

        const deleted = await response.json() as { id?: number };
        expect(deleted.id, 'delete response should identify the deleted cart').toBe(CART_ID);
    });

    // ---------------------------------------------------------
    // Schema Validation
    // ---------------------------------------------------------

    test('GET - Cart response schema @master @sanity @api', async ({ request }) => {
        expect(Number.isInteger(CART_ID) && CART_ID > 0, 'CART_ID must be configured in .env').toBeTruthy();
        const route = Routes.GET_CART_BY_ID.replace('{id}', String(CART_ID));
        const response = await request.get(`${BASE_URL}${route}`);
        expect(response.status(), 'schema cart lookup should return HTTP 200').toBe(200);

        const cart = await response.json() as Cart;
        const schema = DataProvider.readJson('./api/schemas/cart_api_schema.json');
        const ajv = new Ajv({ allErrors: true });
        const validate = ajv.compile(schema);
        const isValid = validate(cart);
        expect(isValid, `cart schema validation failed: ${ajv.errorsText(validate.errors)}`).toBeTruthy();
    });

    // ---------------------------------------------------------
    // End-to-End Cart CRUD Workflow
    // ---------------------------------------------------------

    test.describe.serial('Cart CRUD Workflow', () => {
        test('POST, PUT, DELETE - Cart workflow @master @end-to-end @api', async ({ request }) => {
            expect(Number.isInteger(USER_ID) && USER_ID > 0, 'USER_ID must be configured in .env').toBeTruthy();
            const createPayload = RandomDataUtil.generateCartPayload(USER_ID);
            const createResponse = await request.post(`${BASE_URL}${Routes.CREATE_CART}`, { data: createPayload });
            expect(createResponse.status(), 'workflow cart creation should return HTTP 201').toBe(201);

            const created = await createResponse.json() as Cart;
            expect(typeof created.id, 'workflow should capture the created cart id').toBe('number');
            expect(created.userId, 'created cart should preserve the submitted user id').toBe(USER_ID);
            expect(created.products, 'created cart should preserve the submitted products').toEqual(createPayload.products);

            const updatePayload = RandomDataUtil.generateUpdatedCartPayload(created.userId);
            updatePayload.products[0].productId = created.products[0].productId;
            updatePayload.products[0].quantity = created.products[0].quantity + 1;
            const updateRoute = Routes.UPDATE_CART.replace('{id}', String(created.id));
            const updateResponse = await request.put(`${BASE_URL}${updateRoute}`, { data: updatePayload });
            expect(updateResponse.status(), 'workflow cart update should return HTTP 200').toBe(200);

            const updated = await updateResponse.json() as Cart;
            expect(updated.id, 'workflow update should use the created cart id').toBe(created.id);
            expect(updated.products, 'workflow update should reflect the changed quantity').toEqual(updatePayload.products);
            expect(updated.products[0].quantity, 'workflow should change a product quantity')
                .not.toBe(created.products[0].quantity);

            const deleteRoute = Routes.DELETE_CART.replace('{id}', String(created.id));
            const deleteResponse = await request.delete(`${BASE_URL}${deleteRoute}`);
            expect(deleteResponse.status(), 'workflow cart deletion should return HTTP 200').toBe(200);

        });
    });
});
