import sql from "../../config/db.js";
import { UserRole } from "../auth/auth.types.js";
import { AdminUserRow, RoleRow } from "./user.types.js";

function escapeLikePattern(value: string): string {
    return value.replace(/[!%_]/g, "!$&");
}

export class UserRepository {
    async listRoles(): Promise<RoleRow[]> {
        return sql<RoleRow[]>`
            SELECT name, label, description, permissions, created_at
            FROM roles
            ORDER BY CASE name
                WHEN 'user' THEN 1
                WHEN 'admin' THEN 2
                WHEN 'super_admin' THEN 3
                ELSE 4
            END
        `;
    }

    async listUsers(filters: {
        q?: string;
        role?: UserRole;
        isActive?: boolean;
        limit: number;
        offset: number;
    }) {
        const qCondition = filters.q
            ? (() => {
                const pattern = `%${escapeLikePattern(filters.q)}%`;
                return sql`AND (u.name ILIKE ${pattern} ESCAPE '!' OR u.email ILIKE ${pattern} ESCAPE '!')`;
            })()
            : sql``;

        const roleCondition = filters.role ? sql`AND u.role = ${filters.role}` : sql``;
        const activeCondition =
            filters.isActive !== undefined ? sql`AND u.is_active = ${filters.isActive}` : sql``;

        const [users, countRows, roleCounts] = await Promise.all([
            sql<AdminUserRow[]>`
                SELECT
                    u.id,
                    u.name,
                    u.email,
                    u.role,
                    u.is_verified,
                    u.is_active,
                    u.created_at,
                    u.updated_at,
                    COUNT(o.id)::int AS orders_count,
                    COALESCE(SUM(CASE WHEN o.payment_status IN ('paid', 'succeeded', 'success') THEN o.total ELSE 0 END), 0) AS total_spent
                FROM users u
                LEFT JOIN orders o ON o.user_id = u.id
                WHERE u.deleted_at IS NULL
                ${qCondition}
                ${roleCondition}
                ${activeCondition}
                GROUP BY u.id
                ORDER BY u.created_at DESC
                LIMIT ${filters.limit} OFFSET ${filters.offset}
            `,
            sql<{ total: number }[]>`
                SELECT COUNT(*)::int AS total
                FROM users u
                WHERE u.deleted_at IS NULL
                ${qCondition}
                ${roleCondition}
                ${activeCondition}
            `,
            sql<{ role: UserRole; count: number }[]>`
                SELECT role, COUNT(*)::int AS count
                FROM users
                WHERE deleted_at IS NULL
                GROUP BY role
            `,
        ]);

        const counts: Record<string, number> = {
            all: 0,
            user: 0,
            admin: 0,
            super_admin: 0,
        };
        for (const row of roleCounts) {
            counts[row.role] = row.count;
            counts.all += row.count;
        }

        return {
            users,
            total: countRows[0]?.total ?? 0,
            counts,
        };
    }

    async findById(userId: string): Promise<AdminUserRow | undefined> {
        const [user] = await sql<AdminUserRow[]>`
            SELECT
                u.id,
                u.name,
                u.email,
                u.role,
                u.is_verified,
                u.is_active,
                u.created_at,
                u.updated_at,
                COUNT(o.id)::int AS orders_count,
                COALESCE(SUM(CASE WHEN o.payment_status IN ('paid', 'succeeded', 'success') THEN o.total ELSE 0 END), 0) AS total_spent
            FROM users u
            LEFT JOIN orders o ON o.user_id = u.id
            WHERE u.id = ${userId} AND u.deleted_at IS NULL
            GROUP BY u.id
            LIMIT 1
        `;
        return user;
    }

    async findByEmail(email: string): Promise<{ id: string; email: string } | undefined> {
        const [user] = await sql<{ id: string; email: string }[]>`
            SELECT id, email
            FROM users
            WHERE email = ${email} AND deleted_at IS NULL
            LIMIT 1
        `;
        return user;
    }

    async createUser(data: {
        name: string;
        email: string;
        password: string;
        role: UserRole;
        is_verified: boolean;
        is_active: boolean;
    }): Promise<AdminUserRow> {
        const [created] = await sql<AdminUserRow[]>`
            INSERT INTO users (name, email, password, role, is_verified, is_active)
            VALUES (${data.name}, ${data.email}, ${data.password}, ${data.role}, ${data.is_verified}, ${data.is_active})
            RETURNING id, name, email, role, is_verified, is_active, created_at, updated_at
        `;
        return { ...created, orders_count: 0, total_spent: 0 };
    }

    async updateUser(
        userId: string,
        fields: {
            name: string;
            email: string;
            role: UserRole;
            is_verified: boolean;
            is_active: boolean;
            password?: string;
        }
    ): Promise<AdminUserRow | undefined> {
        const [updated] = fields.password
            ? await sql<AdminUserRow[]>`
                UPDATE users
                SET name = ${fields.name},
                    email = ${fields.email},
                    role = ${fields.role},
                    is_verified = ${fields.is_verified},
                    is_active = ${fields.is_active},
                    password = ${fields.password},
                    updated_at = CURRENT_TIMESTAMP
                WHERE id = ${userId} AND deleted_at IS NULL
                RETURNING id, name, email, role, is_verified, is_active, created_at, updated_at
            `
            : await sql<AdminUserRow[]>`
                UPDATE users
                SET name = ${fields.name},
                    email = ${fields.email},
                    role = ${fields.role},
                    is_verified = ${fields.is_verified},
                    is_active = ${fields.is_active},
                    updated_at = CURRENT_TIMESTAMP
                WHERE id = ${userId} AND deleted_at IS NULL
                RETURNING id, name, email, role, is_verified, is_active, created_at, updated_at
            `;

        return updated;
    }

    async hasOrders(userId: string): Promise<boolean> {
        const [row] = await sql<{ exists: boolean }[]>`
            SELECT EXISTS(SELECT 1 FROM orders WHERE user_id = ${userId}) AS exists
        `;
        return Boolean(row?.exists);
    }

    async softDeleteUser(userId: string): Promise<{ id: string } | undefined> {
        const [deleted] = await sql<{ id: string }[]>`
            UPDATE users
            SET deleted_at = CURRENT_TIMESTAMP,
                is_active = FALSE,
                updated_at = CURRENT_TIMESTAMP
            WHERE id = ${userId} AND deleted_at IS NULL
            RETURNING id
        `;
        return deleted;
    }

    async hardDeleteUser(userId: string): Promise<{ id: string } | undefined> {
        const [deleted] = await sql<{ id: string }[]>`
            DELETE FROM users
            WHERE id = ${userId}
            RETURNING id
        `;
        return deleted;
    }
}
