import { BaseError } from "../../common/errors/base.error.js";
import { AdminRepository } from "./admin.repository.js";
import { AdminOrdersQuery, CreateCouponDTO, OrderStatus, UpdateCouponDTO } from "./admin.types.js";

const VALID_ORDER_STATUSES = new Set<OrderStatus>([
    "pending",
    "processing",
    "shipped",
    "delivered",
    "cancelled",
]);

export class AdminService {
    private adminRepository: AdminRepository;

    constructor(adminRepository: AdminRepository) {
        this.adminRepository = adminRepository;
    }

    async getStats() {
        return this.adminRepository.getDashboardStats();
    }

    async listOrders(query: AdminOrdersQuery = {}) {
        const q = query.q?.trim() || undefined;
        const status = query.status?.trim() || undefined;
        const paymentStatus = query.payment_status?.trim() || undefined;

        const parsedPage = Number(query.page);
        const page = Number.isFinite(parsedPage) && parsedPage > 0 ? Math.trunc(parsedPage) : 1;

        const parsedLimit = Number(query.limit);
        const limit =
            Number.isFinite(parsedLimit) && parsedLimit > 0
                ? Math.min(100, Math.trunc(parsedLimit))
                : 15;

        const offset = (page - 1) * limit;
        const { orders, total } = await this.adminRepository.listOrders({
            q,
            status,
            paymentStatus,
            limit,
            offset,
        });

        return {
            orders,
            meta: {
                total,
                page,
                limit,
                totalPages: Math.max(1, Math.ceil(total / limit)),
            },
        };
    }

    async updateOrderStatus(orderId: string, status: string) {
        if (!VALID_ORDER_STATUSES.has(status as OrderStatus)) {
            throw new BaseError(
                "InvalidOrderStatus",
                400,
                true,
                "Status must be pending, processing, shipped, delivered, or cancelled"
            );
        }

        const updated = await this.adminRepository.updateOrderStatus(orderId, status as OrderStatus);
        if (!updated) {
            throw new BaseError("OrderNotFound", 404, true, "Order not found");
        }
        return updated;
    }

    async listCoupons() {
        return this.adminRepository.listCoupons();
    }

    async createCoupon(data: CreateCouponDTO) {
        const code = data.code?.trim().toUpperCase();
        const discountType = data.discount_type;
        const discountValue = Number(data.discount_value);
        const expiresAt = data.expires_at;

        if (!code || !expiresAt || !["percentage", "fixed"].includes(discountType)) {
            throw new BaseError(
                "InvalidCoupon",
                400,
                true,
                "Code, discount type, discount value, and expiration date are required"
            );
        }

        if (!Number.isFinite(discountValue) || discountValue <= 0) {
            throw new BaseError("InvalidCoupon", 400, true, "Discount value must be greater than 0");
        }

        if (discountType === "percentage" && discountValue > 100) {
            throw new BaseError("InvalidCoupon", 400, true, "Percentage discount cannot exceed 100");
        }

        if (Number.isNaN(new Date(expiresAt).getTime())) {
            throw new BaseError("InvalidCoupon", 400, true, "Expiration date is invalid");
        }

        const existing = await this.adminRepository.findCouponByCode(code);
        if (existing) {
            throw new BaseError("CouponAlreadyExists", 409, true, "A coupon with this code already exists");
        }

        return this.adminRepository.createCoupon({
            code,
            discount_type: discountType,
            discount_value: discountValue,
            expires_at: expiresAt,
            is_active: data.is_active ?? true,
        });
    }

    async updateCoupon(couponId: string, data: UpdateCouponDTO) {
        const existing = await this.adminRepository.findCouponById(couponId);
        if (!existing) {
            throw new BaseError("CouponNotFound", 404, true, "Coupon not found");
        }

        const nextCode = data.code !== undefined ? data.code.trim().toUpperCase() : existing.code;
        const nextType = (data.discount_type ?? existing.discount_type) as "percentage" | "fixed";
        const nextValue =
            data.discount_value !== undefined
                ? Number(data.discount_value)
                : Number(existing.discount_value);
        const nextExpiresAt = data.expires_at ?? existing.expires_at;
        const nextIsActive = data.is_active ?? existing.is_active;

        if (!nextCode || !["percentage", "fixed"].includes(nextType)) {
            throw new BaseError("InvalidCoupon", 400, true, "Invalid coupon configuration");
        }

        if (!Number.isFinite(nextValue) || nextValue <= 0) {
            throw new BaseError("InvalidCoupon", 400, true, "Discount value must be greater than 0");
        }

        if (nextType === "percentage" && nextValue > 100) {
            throw new BaseError("InvalidCoupon", 400, true, "Percentage discount cannot exceed 100");
        }

        if (nextCode !== existing.code) {
            const duplicate = await this.adminRepository.findCouponByCode(nextCode);
            if (duplicate && duplicate.id !== couponId) {
                throw new BaseError("CouponAlreadyExists", 409, true, "A coupon with this code already exists");
            }
        }

        return this.adminRepository.updateCoupon(couponId, {
            code: nextCode,
            discount_type: nextType,
            discount_value: nextValue,
            expires_at: nextExpiresAt,
            is_active: nextIsActive,
        });
    }

    async deleteCoupon(couponId: string) {
        const deleted = await this.adminRepository.deleteCoupon(couponId);
        if (!deleted) {
            throw new BaseError("CouponNotFound", 404, true, "Coupon not found");
        }
        return deleted;
    }
}
