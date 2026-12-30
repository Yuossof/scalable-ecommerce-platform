import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { BaseError } from "../../common/errors/base.error.js";
import { AdminService } from "./admin.service.js";

describe("AdminService", () => {
    it("validates order status transitions", async () => {
        const repo = {
            updateOrderStatus: async (id: string, status: string) => ({ id, status }),
        };
        const service = new AdminService(repo as never);

        const updated = await service.updateOrderStatus("order-1", "shipped");
        assert.deepEqual(updated, { id: "order-1", status: "shipped" });

        await assert.rejects(
            service.updateOrderStatus("order-1", "invalid_status"),
            (err: BaseError) => err.name === "InvalidOrderStatus" && err.statusCode === 400
        );
    });

    it("validates coupon creation rules and normalizes code", async () => {
        let createdCode = "";
        const repo = {
            findCouponByCode: async () => undefined,
            createCoupon: async (data: { code: string }) => {
                createdCode = data.code;
                return { id: "c-1", ...data };
            },
        };
        const service = new AdminService(repo as never);

        await service.createCoupon({
            code: " summer25 ",
            discount_type: "percentage",
            discount_value: 25,
            expires_at: "2027-01-01T00:00:00.000Z",
        });

        assert.equal(createdCode, "SUMMER25");

        await assert.rejects(
            service.createCoupon({
                code: "BAD",
                discount_type: "percentage",
                discount_value: 150,
                expires_at: "2027-01-01T00:00:00.000Z",
            }),
            (err: BaseError) => err.name === "InvalidCoupon" && err.statusCode === 400
        );
    });
});
