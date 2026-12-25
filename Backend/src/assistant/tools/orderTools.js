import { ORDER_STATUSES } from "../../constants.js";
import { listOrders } from "../../services/order.service.js";
import { MAX_ORDERS_LISTED } from "../config.js";
import { clampLimit, DEFAULT_RESULTS } from "./shared.js";

const shortId = (id) => `#${String(id).slice(-8).toUpperCase()}`;

// "2026-12-15T10:00:00Z" -> "2026-12-15"
const toDay = (date) => date?.toISOString().slice(0, 10);

const orderForModel = (order) => ({
  orderId: order.id,
  orderNumber: shortId(order.id),
  placedOn: toDay(order.createdAt),
  status: order.status,
  total: order.totals?.total,
  itemCount: order.totals?.itemCount,
  items: order.items.map((item) => ({
    productId: String(item.product),
    title: item.title,
    quantity: item.quantity,
    price: item.price,
    status: item.status,
    shippedOn: toDay(item.shippedAt) ?? null,
    deliveredOn: toDay(item.deliveredAt) ?? null,
  })),
});

export const listMyOrders = {
  name: "list_my_orders",
  description:
    "The buyer's orders, newest first, with each item's shipping status (placed, shipped, delivered, cancelled). Use it for any question about orders, deliveries or past purchases.",
  parameters: {
    type: "object",
    properties: {
      status: {
        type: "string",
        enum: ORDER_STATUSES,
        description: "Only orders with this status",
      },
      limit: {
        type: "integer",
        description: `1 to ${MAX_ORDERS_LISTED}. Default ${DEFAULT_RESULTS}`,
      },
    },
  },
  run: async (args, ctx) => {
    const limit = clampLimit(args.limit, MAX_ORDERS_LISTED);
    const status = ORDER_STATUSES.includes(args.status)
      ? args.status
      : undefined;
    const orders = await listOrders(ctx.user._id, { status, limit });
    return {
      output: { orders: orders.map(orderForModel) },
      display: orders.length ? { type: "orders", orders } : null,
    };
  },
};
