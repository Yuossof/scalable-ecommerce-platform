import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { BaseError } from "../../common/errors/base.error.js";
import { ProductsService } from "./products.service.js";
import type { NormalizedProductListQuery } from "./products.types.js";

const skuData = {
    product_id: "product-1",
    sku: "SKU-1",
    attributes_ids: [],
};

const createService = (
    createSku: (data: typeof skuData & {
        quantity: number | string;
        price: number | string;
        compare_at_price?: number | null;
    }) => Promise<unknown>
) => {
    const repository = {
        createSku,
    };
    const storage = {
        uploadImage: async () => "https://example.com/image.jpg",
    };

    return new ProductsService(repository as never, storage as never);
};

describe("ProductsService.createSku", () => {
    it("normalizes multipart quantity and price values before persistence", async () => {
        let receivedData: typeof skuData & { quantity: number | string; price: number | string } | undefined;
        const service = createService(async (data) => {
            receivedData = data;
            return data;
        });

        await service.createSku(
            { ...skuData, quantity: "10", price: "12.50" },
            [],
            {} as Express.Multer.File
        );

        assert.deepEqual(receivedData, {
            ...skuData,
            quantity: 10,
            price: 12.5,
            compare_at_price: null,
        });
    });

    it("rejects invalid or unsafe SKU values", async () => {
        const service = createService(async (data) => data);

        for (const data of [
            { quantity: "-1", price: "10" },
            { quantity: "1.5", price: "10" },
            { quantity: "10", price: "not-a-number" },
            { quantity: "10", price: "Infinity" },
            { quantity: "", price: "10" },
            { quantity: "10", price: " " },
        ]) {
            await assert.rejects(
                service.createSku({ ...skuData, ...data }, [], {} as Express.Multer.File),
                (error: BaseError) =>
                    error.name === "InvalidSku" && error.statusCode === 400
            );
        }
    });
});

describe("ProductsService.listCatalogWithSkus", () => {
    it("normalizes category, price ranges, search, sort, and pagination bounds", () => {
        const service = new ProductsService({} as never, {} as never);

        const normalized = service.normalizeCatalogQuery({
            category: " laptops ",
            price: "0-100, 1000+, invalid",
            minPrice: "10",
            maxPrice: "1500",
            q: "  macbook  ",
            sort: "price-asc",
            page: "2",
            limit: "500",
        });

        assert.deepEqual(normalized, {
            category: "laptops",
            priceRanges: [
                { min: 0, max: 100 },
                { min: 1000, max: null },
            ],
            hasInvalidPriceFilter: false,
            minPrice: 10,
            maxPrice: 1500,
            q: "macbook",
            sort: "price-asc",
            page: 2,
            limit: 100,
        });

        const invalidSortAndPrice = service.normalizeCatalogQuery({
            price: "bad-range",
            sort: "unknown",
        });
        assert.equal(invalidSortAndPrice.sort, "newest");
        assert.equal(invalidSortAndPrice.hasInvalidPriceFilter, true);
    });

    it("clamps requested page to totalPages and forwards server filters and facets", async () => {
        let receivedFilters: NormalizedProductListQuery | undefined;
        let receivedPagination: { limit: number; offset: number } | undefined;

        const repository = {
            findCatalogMetaAndFacets: async (filters: NormalizedProductListQuery) => {
                receivedFilters = filters;
                return {
                    total: 15,
                    facets: {
                        categories: { laptops: 10, phones: 5 },
                        prices: { "0-100": 3, "100-300": 12, "300-500": 0, "500-1000": 0, "1000+": 0 },
                    },
                };
            },
            findCatalogWithSkus: async (
                _filters: NormalizedProductListQuery,
                pagination?: { limit: number; offset: number }
            ) => {
                receivedPagination = pagination;
                return [{ id: "prod-1", name: "Laptop" }];
            },
        };

        const service = new ProductsService(repository as never, {} as never);
        const result = await service.listCatalogWithSkus({
            category: "laptops",
            price: "100-300",
            sort: "price-desc",
            page: "5",
            limit: "12",
        });

        assert.equal(receivedFilters?.category, "laptops");
        assert.equal(receivedFilters?.sort, "price-desc");
        assert.deepEqual(receivedPagination, { limit: 12, offset: 12 });
        assert.deepEqual(result.meta, {
            total: 15,
            page: 2,
            limit: 12,
            totalPages: 2,
        });
        assert.equal(result.facets.categories.laptops, 10);
        assert.equal(result.products.length, 1);
    });
});

describe("ProductsService.searchProducts", () => {
    it("returns a bounded catalog match list for a normalized search query", async () => {
        let receivedFilters: NormalizedProductListQuery | undefined;
        let receivedPagination: { limit: number; offset: number } | undefined;
        const service = new ProductsService({
            findCatalogWithSkus: async (
                filters: NormalizedProductListQuery,
                pagination: { limit: number; offset: number }
            ) => {
                receivedFilters = filters;
                receivedPagination = pagination;
                return [{ id: "product-1", name: "Desk Lamp" }];
            },
        } as never, {} as never);

        const products = await service.searchProducts("  desk lamp ");

        assert.equal(receivedFilters?.q, "desk lamp");
        assert.deepEqual(receivedPagination, { limit: 8, offset: 0 });
        assert.deepEqual(products, [{ id: "product-1", name: "Desk Lamp" }]);
    });

    it("does not query the catalog for searches shorter than two characters", async () => {
        let queried = false;
        const service = new ProductsService({
            findCatalogWithSkus: async () => {
                queried = true;
            },
        } as never, {} as never);

        assert.deepEqual(await service.searchProducts(" x "), []);
        assert.equal(queried, false);
    });
});

describe("ProductsService admin CRUD", () => {
    it("creates product using cover_url when file is omitted and supports update & soft-delete", async () => {
        let deletedId = "";
        let updatedPayload: Record<string, unknown> | undefined;
        const existingProduct = {
            id: "prod-1",
            name: "Keyboard",
            description: "Mechanical",
            summary: "Tactile",
            cover: "https://example.com/kb.jpg",
            images: [],
            category_id: "cat-1",
            is_featured: false,
            created_at: "2026-01-01T00:00:00Z",
            skus: [],
        };

        const repository = {
            create: async (data: { name: string }, cover: string) => ({
                product: { ...existingProduct, name: data.name, cover },
            }),
            getProductById: async (id: string) => (id === "prod-1" ? existingProduct : undefined),
            updateProduct: async (_id: string, fields: Record<string, unknown>) => {
                updatedPayload = fields;
                return { ...existingProduct, ...fields };
            },
            softDeleteProduct: async (id: string) => {
                deletedId = id;
                return id === "prod-1" ? { id } : undefined;
            },
        };

        const service = new ProductsService(repository as never, {} as never);

        const created = await service.createProduct(
            {
                name: "Keyboard Pro",
                description: "Desc",
                summary: "Sum",
                category_id: "cat-1",
                cover_url: "https://example.com/cover.jpg",
            },
            []
        );
        assert.equal(created.product.cover, "https://example.com/cover.jpg");

        await service.updateProduct("prod-1", { name: "Keyboard Ultra", is_featured: true });
        assert.equal(updatedPayload?.name, "Keyboard Ultra");
        assert.equal(updatedPayload?.is_featured, true);

        await service.deleteProduct("prod-1");
        assert.equal(deletedId, "prod-1");

        await assert.rejects(
            service.deleteProduct("missing"),
            (err: BaseError) => err.name === "ProductNotFound" && err.statusCode === 404
        );
    });
});
