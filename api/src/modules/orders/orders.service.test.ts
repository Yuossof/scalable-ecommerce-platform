import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { NotificationMessage } from "../notification/notification.publisher.js";
import type { ICartItemWithSku, IOrder } from "./orders.types.js";
import { OrdersService } from "./orders.service.js";

describe("OrdersService", () => {
    it("publishes an HTML order receipt to the customer's email", async () => {
        const events: string[] = [];
        const messages: NotificationMessage[] = [];
        const order: IOrder = {
            id: "order-123",
            user_id: "user-1",
            subtotal: 25,
            discount: 0,
            shipping_cost: 0,
            total: 25,
            status: "pending",
            payment_status: "pending",
            created_at: "2027-01-01T00:00:00.000Z",
            updated_at: "2027-01-01T00:00:00.000Z",
        };
        const cartItems: ICartItemWithSku[] = [
            {
                cart_item_id: "cart-item-1",
                cart_id: "cart-1",
                sku_id: "sku-1",
                user_id: "user-1",
                product_name: "Shirt <script>",
                quantity: 2,
                cover: "",
                summary: "",
                sku: "SHIRT-M",
                price: 12.5,
                created_at: "2027-01-01T00:00:00.000Z",
                updated_at: "2027-01-01T00:00:00.000Z",
            },
        ];
        const repository = {
            createWithItems: async () => {
                events.push("order-created");
                return { order, orderItems: [] };
            },
            findOrderEmailRecipient: async () => ({
                name: "Ada <script>",
                email: "ada@example.com",
            }),
        };
        const cartRepository = {
            getCartItems: async () => cartItems,
        };
        const paymentsService = {
            createPaymentIntent: async () => {
                events.push("payment-intent-created");
                return { clientSecret: "client-secret" };
            },
        };
        const notificationPublisher = async (message: NotificationMessage) => {
            events.push("notification-published");
            messages.push(message);
        };
        const service = new OrdersService(
            repository as never,
            cartRepository as never,
            paymentsService as never,
            {} as never,
            notificationPublisher
        );

        const result = await service.create("user-1");

        assert.equal(result.clientSecret, "client-secret");
        assert.deepEqual(events, [
            "order-created",
            "payment-intent-created",
            "notification-published",
        ]);
        assert.equal(messages.length, 1);
        assert.equal(messages[0]?.email, "ada@example.com");
        assert.equal(messages[0]?.subject, "Order received: order-123");
        assert.match(messages[0]?.body ?? "", /Ada &lt;script&gt;/);
        assert.match(messages[0]?.body ?? "", /Shirt &lt;script&gt;/);
        assert.match(messages[0]?.body ?? "", /SHIRT-M/);
        assert.match(messages[0]?.body ?? "", /\$25\.00/);
    });
});
