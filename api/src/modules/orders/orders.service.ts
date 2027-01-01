import { CartItemsRepository } from "../carts/cart-items.repository.js";
import { OrdersRepository } from "./orders.repository.js";
import { PaymentsService } from "../payment/payments.service.js";
import { BaseError } from "../../common/errors/base.error.js";
import {
  calculateCartSubtotal,
  CouponsService,
} from "../coupons/coupons.service.js";
import {
  publishNotificationMessage,
  type NotificationMessage,
} from "../notification/notification.publisher.js";
import type { ICartItemWithSku, IOrder } from "./orders.types.js";

type NotificationPublisher = (message: NotificationMessage) => Promise<void>;

function escapeHtml(value: string): string {
    return value.replace(/[&<>"']/g, (character) => {
        const escaped: Record<string, string> = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;",
        };
        return escaped[character]!;
    });
}

function formatUsd(value: number | string): string {
    return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
    }).format(Number(value));
}

function buildOrderEmailBody(
    customerName: string,
    order: IOrder,
    items: ICartItemWithSku[]
): string {
    const itemRows = items.map((item) => `
        <tr>
            <td>${escapeHtml(item.product_name)}</td>
            <td>${escapeHtml(item.sku ?? "")}</td>
            <td>${item.quantity}</td>
            <td>${formatUsd(item.price)}</td>
            <td>${formatUsd(Number(item.price) * item.quantity)}</td>
        </tr>
    `).join("");

    return `
        <html>
            <body>
                <h1>Order received</h1>
                <p>Hello ${escapeHtml(customerName)},</p>
                <p>We received your order <strong>${escapeHtml(order.id)}</strong>.</p>
                <p>Payment status: ${escapeHtml(order.payment_status ?? "pending")}</p>
                <table>
                    <thead>
                        <tr>
                            <th>Item</th>
                            <th>SKU</th>
                            <th>Quantity</th>
                            <th>Unit price</th>
                            <th>Total</th>
                        </tr>
                    </thead>
                    <tbody>${itemRows}</tbody>
                </table>
                ${order.coupon_code ? `<p>Coupon: ${escapeHtml(order.coupon_code)}</p>` : ""}
                <p>Subtotal: ${formatUsd(order.subtotal)}</p>
                <p>Discount: ${formatUsd(order.discount ?? 0)}</p>
                <p><strong>Order total: ${formatUsd(order.total)}</strong></p>
                <p>Thank you for your order.</p>
            </body>
        </html>
    `;
}

export class OrdersService {
    private orderRepository: OrdersRepository
    private cartItemsRepository: CartItemsRepository
    private paymentsService: PaymentsService
    private couponsService: CouponsService

    constructor(
        orderRepo: OrdersRepository,
        cartItemsRepository: CartItemsRepository,
        paymentsService: PaymentsService,
        couponsService: CouponsService,
        private readonly notificationPublisher: NotificationPublisher = publishNotificationMessage,
    ) {
        this.orderRepository = orderRepo
        this.cartItemsRepository = cartItemsRepository
        this.paymentsService = paymentsService
        this.couponsService = couponsService
    }

    async create(userId: string, couponCode?: string) {
        const cartItems = await this.cartItemsRepository.getCartItems(userId)

        if (!cartItems || cartItems.length === 0) {
            throw new BaseError(
                "EmptyCart",
                400,
                true,
                "Cannot create order from an empty cart"
            );
        }

        const subtotal = calculateCartSubtotal(cartItems)

        // Coupon codes are re-validated here: a preview shown earlier is never
        // trusted, and totals are always recalculated from the current cart.
        const applied = couponCode
            ? await this.couponsService.applyToSubtotal(couponCode, subtotal)
            : null
        const discount = applied?.discount ?? 0
        const cartId = cartItems[0].cart_id;

        const { order, orderItems } = await this.orderRepository.createWithItems(
            userId,
            cartId,
            subtotal,
            discount,
            applied?.code ?? null,
            cartItems
        )

        const { clientSecret } = await this.paymentsService.createPaymentIntent(
            order.id,
            Number(order.total),
            userId
        )

        await this.publishOrderReceivedEmail(userId, order, cartItems)

        return {
            order: {
                ...order,
                orderItems
            },
            clientSecret
        }
    }

    private async publishOrderReceivedEmail(
        userId: string,
        order: IOrder,
        items: ICartItemWithSku[]
    ): Promise<void> {
        try {
            const customer = await this.orderRepository.findOrderEmailRecipient(userId)
            if (!customer) {
                console.error(`Cannot publish order email for ${order.id}: customer not found`)
                return
            }

            await this.notificationPublisher({
                email: customer.email,
                subject: `Order received: ${order.id}`,
                body: buildOrderEmailBody(customer.name, order, items),
            })
        } catch (error) {
            console.error(`Failed to publish order email for ${order.id}:`, error)
        }
    }

    async getOrders(userId: string) {
        return this.orderRepository.findAllByUserId(userId)
    }

    async getOrder(userId: string, orderId: string) {
        return this.orderRepository.findByIdAndUserId(userId, orderId)
    }

    async updateOrderStatus(orderId: string, status: string) {

    }

}
