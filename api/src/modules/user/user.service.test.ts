import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { BaseError } from "../../common/errors/base.error.js";
import { UserService } from "./user.service.js";
import type { AdminUserRow } from "./user.types.js";

function makeUser(overrides: Partial<AdminUserRow> = {}): AdminUserRow {
    return {
        id: "user-1",
        name: "Jane Doe",
        email: "jane@example.com",
        role: "user",
        is_verified: true,
        is_active: true,
        created_at: "2026-01-01T00:00:00.000Z",
        updated_at: null,
        orders_count: 0,
        total_spent: 0,
        ...overrides,
    };
}

describe("UserService", () => {
    it("creates a user or admin and hashes password", async () => {
        let savedPassword = "";
        let savedRole = "";
        const repo = {
            findByEmail: async () => undefined,
            createUser: async (data: {
                name: string;
                email: string;
                password: string;
                role: string;
                is_verified: boolean;
                is_active: boolean;
            }) => {
                savedPassword = data.password;
                savedRole = data.role;
                return makeUser({ email: data.email, name: data.name, role: data.role as AdminUserRow["role"] });
            },
        };

        const service = new UserService(repo as never);
        const created = await service.createUser("admin", {
            name: "Alex Admin",
            email: " ALEX@example.com ",
            password: "password123",
            role: "admin",
        });

        assert.equal(created.email, "alex@example.com");
        assert.equal(savedRole, "admin");
        assert.notEqual(savedPassword, "password123");
        assert.ok(savedPassword.startsWith("$2"));
    });

    it("forbids regular admins from creating or modifying super_admin accounts", async () => {
        const repo = {
            findByEmail: async () => undefined,
            findById: async () => makeUser({ id: "sa-1", role: "super_admin" }),
        };
        const service = new UserService(repo as never);

        await assert.rejects(
            service.createUser("admin", {
                name: "Root",
                email: "root@example.com",
                password: "password123",
                role: "super_admin",
            }),
            (err: BaseError) => err.statusCode === 403 && err.name === "Forbidden"
        );

        await assert.rejects(
            service.updateUser("admin-1", "admin", "sa-1", { name: "Hijack" }),
            (err: BaseError) => err.statusCode === 403 && err.name === "Forbidden"
        );
    });

    it("prevents self-demotion, self-deactivation, and self-deletion", async () => {
        const repo = {
            findById: async () => makeUser({ id: "admin-1", role: "admin" }),
        };
        const service = new UserService(repo as never);

        await assert.rejects(
            service.updateUser("admin-1", "admin", "admin-1", { role: "user" }),
            (err: BaseError) => err.name === "CannotDemoteSelf" && err.statusCode === 400
        );

        await assert.rejects(
            service.updateUser("admin-1", "admin", "admin-1", { is_active: false }),
            (err: BaseError) => err.name === "CannotDeactivateSelf" && err.statusCode === 400
        );

        await assert.rejects(
            service.deleteUser("admin-1", "admin", "admin-1"),
            (err: BaseError) => err.name === "CannotDeleteSelf" && err.statusCode === 400
        );
    });

    it("soft-deletes users with orders and hard-deletes users without orders", async () => {
        const calls: string[] = [];
        const repo = {
            findById: async (id: string) => makeUser({ id }),
            hasOrders: async (id: string) => id === "user-with-orders",
            softDeleteUser: async (id: string) => {
                calls.push(`soft:${id}`);
                return { id };
            },
            hardDeleteUser: async (id: string) => {
                calls.push(`hard:${id}`);
                return { id };
            },
        };
        const service = new UserService(repo as never);

        const softResult = await service.deleteUser("admin-1", "admin", "user-with-orders");
        const hardResult = await service.deleteUser("admin-1", "admin", "user-no-orders");

        assert.equal(softResult.mode, "soft_deleted");
        assert.equal(hardResult.mode, "deleted");
        assert.deepEqual(calls, ["soft:user-with-orders", "hard:user-no-orders"]);
    });
});
