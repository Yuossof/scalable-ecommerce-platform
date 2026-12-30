import sql from "../../config/db.js";
import { CreateCouponDTO, OrderStatus } from "./admin.types.js";

function escapeLikePattern(value: string): string {
    return value.replace(/[!%_]/g, "!$&");
}

export class AdminRepository {
    async getDashboardStats() {
        const [
            orderStatsRows,
            productStatsRows,
            userStatsRows,
            statusBreakdownRows,
            recentOrders,
            lowStockSkus,
        ] = await Promise.all([
            sql<{
                total_orders: number;
                paid_orders: number;
                pending_orders: number;
                total_revenue: string;
            }[]>`
                SELECT
                    COUNT(*)::int AS total_orders,
                    COUNT(*) FILTER (WHERE payment_status IN ('paid', 'succeeded', 'success'))::int AS paid_orders,
                    COUNT(*) FILTER (WHERE status = 'pending')::int AS pending_orders,
                    COALESCE(SUM(CASE WHEN payment_status IN ('paid', 'succeeded', 'success') THEN total ELSE 0 END), 0) AS total_revenue
                FROM orders
                WHERE deleted_at IS NULL
            `,
            sql<{
                total_products: number;
                featured_products: number;
                total_skus: number;
                low_stock_skus: number;
                out_of_stock_skus: number;
            }[]>`
                SELECT
                    (SELECT COUNT(*)::int FROM products WHERE deleted_at IS NULL) AS total_products,
                    (SELECT COUNT(*)::int FROM products WHERE deleted_at IS NULL AND is_featured = TRUE) AS featured_products,
                    (SELECT COUNT(*)::int FROM products_skus WHERE deleted_at IS NULL) AS total_skus,
                    (SELECT COUNT(*)::int FROM products_skus WHERE deleted_at IS NULL AND quantity > 0 AND quantity <= 5) AS low_stock_skus,
                    (SELECT COUNT(*)::int FROM products_skus WHERE deleted_at IS NULL AND quantity = 0) AS out_of_stock_skus
            `,
            sql<{
                total_users: number;
                total_customers: number;
                total_admins: number;
                active_users: number;
            }[]>`
                SELECT
                    COUNT(*)::int AS total_users,
                    COUNT(*) FILTER (WHERE role = 'user')::int AS total_customers,
                    COUNT(*) FILTER (WHERE role IN ('admin', 'super_admin'))::int AS total_admins,
                    COUNT(*) FILTER (WHERE is_active = TRUE)::int AS active_users
                FROM users
                WHERE deleted_at IS NULL
            `,
            sql<{ status: string; count: number }[]>`
                SELECT status, COUNT(*)::int AS count
                FROM orders
                WHERE deleted_at IS NULL
                GROUP BY status
                ORDER BY count DESC
            `,
            sql`
                SELECT
                    o.id,
                    o.total,
                    o.status,
                    o.payment_status,
                    o.created_at,
                    u.name AS customer_name,
                    u.email AS customer_email
                FROM orders o
                LEFT JOIN users u ON u.id = o.user_id
                WHERE o.deleted_at IS NULL
                ORDER BY o.created_at DESC
                LIMIT 6
            `,
            sql`
                SELECT
                    ps.id,
                    ps.sku,
                    ps.quantity,
                    ps.price,
                    p.id AS product_id,
                    p.name AS product_name
                FROM products_skus ps
                INNER JOIN products p ON p.id = ps.product_id AND p.deleted_at IS NULL
                WHERE ps.deleted_at IS NULL AND ps.quantity <= 5
                ORDER BY ps.quantity ASC, ps.created_at DESC
                LIMIT 6
            `,
        ]);

        return {
            orders: orderStatsRows[0],
            products: productStatsRows[0],
            users: userStatsRows[0],
            statusBreakdown: statusBreakdownRows,
            recentOrders,
            lowStockSkus,
        };
    }

    async listOrders(filters: {
        q?: string;
        status?: string;
        paymentStatus?: string;
        limit: number;
        offset: number;
    }) {
        const qCondition = filters.q
            ? (() => {
                const pattern = `%${escapeLikePattern(filters.q)}%`;
                return sql`AND (
                    o.id::text ILIKE ${pattern} ESCAPE '!'
                    OR COALESCE(u.name, '') ILIKE ${pattern} ESCAPE '!'
                    OR COALESCE(u.email, '') ILIKE ${pattern} ESCAPE '!'
                )`;
            })()
            : sql``;

        const statusCondition = filters.status ? sql`AND o.status = ${filters.status}` : sql``;
        const paymentCondition = filters.paymentStatus
            ? sql`AND o.payment_status = ${filters.paymentStatus}`
            : sql``;

        const [orders, countRows] = await Promise.all([
            sql`
                SELECT
                    o.id AS order_id,
                    o.user_id,
                    u.name AS customer_name,
                    u.email AS customer_email,
                    o.subtotal,
                    o.discount,
                    o.coupon_code,
                    o.total,
                    o.status,
                    o.payment_status,
                    o.created_at,
                    COALESCE(
                        json_agg(
                            json_build_object(
                                'id', oi.id,
                                'products_sku_id', oi.products_sku_id,
                                'product_id', p.id,
                                'product_name', p.name,
                                'sku', ps.sku,
                                'cover', COALESCE(ps.cover, p.cover),
                                'summary', p.summary,
                                'quantity', oi.quantity,
                                'unit_price', oi.unit_price
                            )
                            ORDER BY oi.created_at ASC
                        ) FILTER (WHERE oi.id IS NOT NULL), '[]'
                    ) AS items
                FROM orders o
                LEFT JOIN users u ON u.id = o.user_id
                LEFT JOIN order_items oi ON o.id = oi.order_id
                LEFT JOIN products_skus ps ON oi.products_sku_id = ps.id
                LEFT JOIN products p ON ps.product_id = p.id
                WHERE o.deleted_at IS NULL
                ${qCondition}
                ${statusCondition}
                ${paymentCondition}
                GROUP BY o.id, u.name, u.email
                ORDER BY o.created_at DESC
                LIMIT ${filters.limit} OFFSET ${filters.offset}
            `,
            sql<{ total: number }[]>`
                SELECT COUNT(*)::int AS total
                FROM orders o
                LEFT JOIN users u ON u.id = o.user_id
                WHERE o.deleted_at IS NULL
                ${qCondition}
                ${statusCondition}
                ${paymentCondition}
            `,
        ]);

        return {
            orders,
            total: countRows[0]?.total ?? 0,
        };
    }

    async updateOrderStatus(orderId: string, status: OrderStatus) {
        const [order] = await sql`
            UPDATE orders
            SET status = ${status}, updated_at = CURRENT_TIMESTAMP
            WHERE id = ${orderId} AND deleted_at IS NULL
            RETURNING id, status, payment_status, updated_at
        `;
        return order;
    }

    async listCoupons() {
        return sql`
            SELECT id, code, discount_type, discount_value, expires_at, is_active, created_at, updated_at
            FROM coupons
            ORDER BY created_at DESC
        `;
    }

    async findCouponById(couponId: string) {
        const [coupon] = await sql`
            SELECT id, code, discount_type, discount_value, expires_at, is_active, created_at, updated_at
            FROM coupons
            WHERE id = ${couponId}
            LIMIT 1
        `;
        return coupon;
    }

    async findCouponByCode(code: string) {
        const [coupon] = await sql`
            SELECT id FROM coupons WHERE UPPER(code) = UPPER(${code}) LIMIT 1
        `;
        return coupon;
    }

    async createCoupon(data: {
        code: string;
        discount_type: "percentage" | "fixed";
        discount_value: number;
        expires_at: string;
        is_active: boolean;
    }) {
        const [coupon] = await sql`
            INSERT INTO coupons (code, discount_type, discount_value, expires_at, is_active)
            VALUES (${data.code}, ${data.discount_type}, ${data.discount_value}, ${data.expires_at}, ${data.is_active})
            RETURNING id, code, discount_type, discount_value, expires_at, is_active, created_at, updated_at
        `;
        return coupon;
    }

    async updateCoupon(
        couponId: string,
        fields: {
            code: string;
            discount_type: "percentage" | "fixed";
            discount_value: number;
            expires_at: string;
            is_active: boolean;
        }
    ) {
        const [coupon] = await sql`
            UPDATE coupons
            SET code = ${fields.code},
                discount_type = ${fields.discount_type},
                discount_value = ${fields.discount_value},
                expires_at = ${fields.expires_at},
                is_active = ${fields.is_active},
                updated_at = CURRENT_TIMESTAMP
            WHERE id = ${couponId}
            RETURNING id, code, discount_type, discount_value, expires_at, is_active, created_at, updated_at
        `;
        return coupon;
    }

    async deleteCoupon(couponId: string) {
        const [coupon] = await sql`
            DELETE FROM coupons
            WHERE id = ${couponId}
            RETURNING id
        `;
        return coupon;
    }
}
