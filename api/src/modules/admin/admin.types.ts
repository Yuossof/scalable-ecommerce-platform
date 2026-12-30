export type OrderStatus = "pending" | "processing" | "shipped" | "delivered" | "cancelled";

export interface AdminOrdersQuery {
    q?: string;
    status?: string;
    payment_status?: string;
    page?: string | number;
    limit?: string | number;
}

export interface CreateCouponDTO {
    code: string;
    discount_type: "percentage" | "fixed";
    discount_value: number | string;
    expires_at: string;
    is_active?: boolean;
}

export interface UpdateCouponDTO {
    code?: string;
    discount_type?: "percentage" | "fixed";
    discount_value?: number | string;
    expires_at?: string;
    is_active?: boolean;
}
