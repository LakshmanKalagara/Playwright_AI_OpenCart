import Ajv from 'ajv';
import { expect, test } from '@playwright/test';
import dotenv from 'dotenv';
import { Routes } from '../../api/endpoints/routes';
import { DataProvider } from '../../utils/DataReader';
import { RandomDataUtil } from '../../utils/dataGenerator';

dotenv.config();

interface Product {
    id: number;
    title: string;
    price: number;
    description: string;
    category: string;
    image: string;
}

function expectProductFields(product: Product): void {
    expect(typeof product.id, 'product id should be a number').toBe('number');
    expect(product.id, 'product id should be positive').toBeGreaterThan(0);
    expect(typeof product.title, 'product title should be a string').toBe('string');
    expect(typeof product.price, 'product price should be a number').toBe('number');
    expect(typeof product.category, 'product category should be a string').toBe('string');
    expect(typeof product.image, 'product image should be a string').toBe('string');
}

test.describe('Products API Tests', () => {
    // ---------------------------------------------------------
    // Configuration
    // ---------------------------------------------------------

    const BASE_URL = process.env.API_BASE_URL || Routes.BASE_URL;
    const PRODUCT_ID = Number(process.env.PRODUCT_ID);
    const LIMIT = Number(process.env.LIMIT);
    const CATEGORY = 'electronics';

    // ---------------------------------------------------------
    // GET - Products
    // ---------------------------------------------------------

    test('GET - All products @master @sanity @api', async ({ request }) => {
        const response = await request.get(`${BASE_URL}${Routes.GET_ALL_PRODUCTS}`);
        expect(response.status(), 'product list should return HTTP 200').toBe(200);

        const products = await response.json() as Product[];
        expect(Array.isArray(products), 'product response should be an array').toBeTruthy();
        expect(products.length, 'product list should not be empty').toBeGreaterThan(0);
        products.forEach(expectProductFields);
    });

    test('GET - Product by ID @master @sanity @api', async ({ request }) => {
        expect(Number.isInteger(PRODUCT_ID) && PRODUCT_ID > 0, 'PRODUCT_ID must be configured in .env').toBeTruthy();
        const route = Routes.GET_PRODUCT_BY_ID.replace('{id}', String(PRODUCT_ID));
        const response = await request.get(`${BASE_URL}${route}`);
        expect(response.status(), 'product lookup should return HTTP 200').toBe(200);

        const product = await response.json() as Product;
        expect(product.id, 'returned product id should match the requested id').toBe(PRODUCT_ID);
        expectProductFields(product);
    });

    test('GET - Products with limit @master @regression @api', async ({ request }) => {
        expect(Number.isInteger(LIMIT) && LIMIT > 0, 'LIMIT must be configured in .env').toBeTruthy();
        const route = Routes.GET_PRODUCTS_WITH_LIMIT.replace('{limit}', String(LIMIT));
        const response = await request.get(`${BASE_URL}${route}`);
        expect(response.status(), 'limited product list should return HTTP 200').toBe(200);

        const products = await response.json() as Product[];
        expect(Array.isArray(products), 'limited product response should be an array').toBeTruthy();
        expect(products.length, 'product count should match LIMIT').toBe(LIMIT);
    });

    test('GET - Products sorted ascending @master @regression @api', async ({ request }) => {
        const route = Routes.GET_PRODUCTS_SORTED.replace('{order}', 'asc');
        const response = await request.get(`${BASE_URL}${route}`);
        expect(response.status(), 'ascending product sort should return HTTP 200').toBe(200);

        const products = await response.json() as Product[];
        const ids = products.map((product) => product.id);
        expect(ids, 'product IDs should be in ascending order').toEqual([...ids].sort((a, b) => a - b));
    });

    test('GET - Products sorted descending @master @regression @api', async ({ request }) => {
        const route = Routes.GET_PRODUCTS_SORTED.replace('{order}', 'desc');
        const response = await request.get(`${BASE_URL}${route}`);
        expect(response.status(), 'descending product sort should return HTTP 200').toBe(200);

        const products = await response.json() as Product[];
        const ids = products.map((product) => product.id);
        expect(ids, 'product IDs should be in descending order').toEqual([...ids].sort((a, b) => b - a));
    });

    test('GET - All product categories @master @sanity @api', async ({ request }) => {
        const response = await request.get(`${BASE_URL}${Routes.GET_ALL_CATEGORIES}`);
        expect(response.status(), 'category list should return HTTP 200').toBe(200);

        const categories = await response.json() as string[];
        expect(Array.isArray(categories), 'category response should be an array').toBeTruthy();
        expect(categories.length, 'category list should not be empty').toBeGreaterThan(0);
    });

    test('GET - Products by category @master @regression @api', async ({ request }) => {
        const route = Routes.GET_PRODUCTS_BY_CATEGORY.replace('{category}', encodeURIComponent(CATEGORY));
        const response = await request.get(`${BASE_URL}${route}`);
        expect(response.status(), 'category product lookup should return HTTP 200').toBe(200);

        const products = await response.json() as Product[];
        expect(Array.isArray(products), 'category product response should be an array').toBeTruthy();
        expect(products.length, 'category should contain products').toBeGreaterThan(0);
        products.forEach((product) => {
            expect(product.category, 'each product should belong to the requested category').toBe(CATEGORY);
        });
    });

    // ---------------------------------------------------------
    // POST - Create Product
    // ---------------------------------------------------------

    test('POST - Create product @master @regression @api', async ({ request }) => {
        const payload = RandomDataUtil.generateProductPayload();
        const response = await request.post(`${BASE_URL}${Routes.CREATE_PRODUCT}`, { data: payload });
        expect(response.status(), 'product creation should return HTTP 201').toBe(201);

        const created = await response.json() as Product;
        expect(typeof created.id, 'created product should include an id').toBe('number');
        expect(created.id, 'created product id should be positive').toBeGreaterThan(0);
        expect(created, 'created product should include the submitted fields').toMatchObject(payload);
    });

    // ---------------------------------------------------------
    // PUT - Update Product
    // ---------------------------------------------------------

    test('PUT - Update product @master @regression @api', async ({ request }) => {
        expect(Number.isInteger(PRODUCT_ID) && PRODUCT_ID > 0, 'PRODUCT_ID must be configured in .env').toBeTruthy();
        const route = Routes.UPDATE_PRODUCT.replace('{id}', String(PRODUCT_ID));
        const payload = RandomDataUtil.generateUpdatedProductPayload();
        const response = await request.put(`${BASE_URL}${route}`, { data: payload });
        expect(response.status(), 'product update should return HTTP 200').toBe(200);

        const updated = await response.json() as Product;
        expect(updated.id, 'updated product id should match the requested id').toBe(PRODUCT_ID);
        expect(updated, 'product response should include the updated fields').toMatchObject(payload);
    });

    // ---------------------------------------------------------
    // DELETE - Product
    // ---------------------------------------------------------

    test('DELETE - Product @master @regression @api', async ({ request }) => {
        expect(Number.isInteger(PRODUCT_ID) && PRODUCT_ID > 0, 'PRODUCT_ID must be configured in .env').toBeTruthy();
        const route = Routes.DELETE_PRODUCT.replace('{id}', String(PRODUCT_ID));
        const response = await request.delete(`${BASE_URL}${route}`);
        expect(response.status(), 'product deletion should return HTTP 200').toBe(200);

        const deleted = await response.json() as { id?: number };
        expect(deleted.id, 'delete response should identify the deleted product').toBe(PRODUCT_ID);
    });

    // ---------------------------------------------------------
    // Schema Validation
    // ---------------------------------------------------------

    test('GET - Product response schema @master @sanity @api', async ({ request }) => {
        expect(Number.isInteger(PRODUCT_ID) && PRODUCT_ID > 0, 'PRODUCT_ID must be configured in .env').toBeTruthy();
        const route = Routes.GET_PRODUCT_BY_ID.replace('{id}', String(PRODUCT_ID));
        const response = await request.get(`${BASE_URL}${route}`);
        expect(response.status(), 'schema product lookup should return HTTP 200').toBe(200);

        const product = await response.json() as Product;
        const schema = DataProvider.readJson('./api/schemas/product_api_schema.json');
        const ajv = new Ajv({ allErrors: true });
        const validate = ajv.compile(schema);
        const isValid = validate(product);
        expect(isValid, `product schema validation failed: ${ajv.errorsText(validate.errors)}`).toBeTruthy();
    });

    // ---------------------------------------------------------
    // End-to-End Product CRUD Workflow
    // ---------------------------------------------------------

    test.describe.serial('Product CRUD Workflow', () => {
        test('POST, PUT, DELETE - Product workflow @master @end-to-end @api', async ({ request }) => {
            const createPayload = RandomDataUtil.generateProductPayload();
            const createResponse = await request.post(`${BASE_URL}${Routes.CREATE_PRODUCT}`, { data: createPayload });
            expect(createResponse.status(), 'workflow product creation should return HTTP 201').toBe(201);

            const created = await createResponse.json() as Product;
            expect(typeof created.id, 'workflow should capture the created product id').toBe('number');
            expect(created, 'created product should contain the submitted fields').toMatchObject(createPayload);

            const updateRoute = Routes.UPDATE_PRODUCT.replace('{id}', String(created.id));
            const updatePayload = RandomDataUtil.generateUpdatedProductPayload();
            const updateResponse = await request.put(`${BASE_URL}${updateRoute}`, { data: updatePayload });
            expect(updateResponse.status(), 'workflow product update should return HTTP 200').toBe(200);

            const updated = await updateResponse.json() as Product;
            expect(updated.id, 'workflow update should use the created product id').toBe(created.id);
            expect(updated, 'workflow response should contain the updated product fields').toMatchObject(updatePayload);

            const deleteRoute = Routes.DELETE_PRODUCT.replace('{id}', String(created.id));
            const deleteResponse = await request.delete(`${BASE_URL}${deleteRoute}`);
            expect(deleteResponse.status(), 'workflow product deletion should return HTTP 200').toBe(200);

        });
    });
});
