import mongoose from "mongoose";
import { MAX_ORDERS_PER_LIST, ORDER_STATUS_FLOW } from "../constants.js";
import { Order } from "../models/order.model.js";
import { Product } from "../models/product.model.js";
import { ApiError } from "../utils/ApiError.js";
import { countItems, roundMoney, sumLines } from "../utils/money.js";
import { nextStatus, orderStatusFromItems } from "../utils/orderStatus.js";
import { assertValidId } from "../utils/validateId.js";

// Tries again if another seller saved the same order in between
const MAX_SAVE_ATTEMPTS = 3;

/* ---------- which items are the seller's ---------- */

/**
 * Ids of every product this seller has added, deleted ones included, so
 * orders for a product the seller has since removed still show up.
 */
const findProductIds = (sellerId) =>
  Product.distinct("_id", { seller: sellerId });

// Returns a check: is this order item one of these products?
const makeIsMine = (productIds) => {
  const ids = new Set(productIds.map(String));
  return (item) => ids.has(String(item.product));
};

/**
 * What a seller sees of an order: only their own items, their share of the
 * money, and where to ship. Other sellers' items and the buyer's account
 * are left out.
 */
const toSellerOrder = (order, isMine) => {
  const items = order.items.filter(isMine).map((item) => ({
    product: item.product,
    title: item.title,
    image: item.image,
    price: item.price,
    quantity: item.quantity,
    status: item.status,
    nextStatus: nextStatus(item.status),
    shippedAt: item.shippedAt ?? null,
    deliveredAt: item.deliveredAt ?? null,
  }));
  const status = orderStatusFromItems(items);
  const counted = items.filter((item) => item.status !== "cancelled");

  return {
    id: order.id,
    createdAt: order.createdAt,
    updatedAt: order.updatedAt,
    status,
    nextStatus: nextStatus(status),
    paymentMethod: order.paymentMethod,
    shippingAddress: order.shippingAddress,
    items,
    totals: { itemCount: countItems(counted), subtotal: sumLines(counted) },
  };
};

// One order that has at least one of this seller's items, or 404
const findOrder = async (sellerId, orderId) => {
  assertValidId(orderId, "order id");
  const productIds = await findProductIds(sellerId);
  const order = await Order.findOne({
    _id: orderId,
    "items.product": { $in: productIds },
  });
  if (!order) throw new ApiError(404, "Order not found");
  return { order, isMine: makeIsMine(productIds) };
};

/* ---------- reading orders ---------- */

/**
 * Orders that contain the seller's products, newest first. With `status`,
 * only orders where one of the seller's items has that status.
 */
export const listSellerOrders = async (sellerId, status) => {
  const productIds = await findProductIds(sellerId);
  const filter = status
    ? {
        items: {
          $elemMatch: {
            product: { $in: productIds },
            // Orders from before item statuses existed count as "placed"
            status: status === "placed" ? { $in: [status, null] } : status,
          },
        },
      }
    : { "items.product": { $in: productIds } };

  const orders = await Order.find(filter)
    .sort({ createdAt: -1 })
    .limit(MAX_ORDERS_PER_LIST);
  const isMine = makeIsMine(productIds);
  return orders.map((order) => toSellerOrder(order, isMine));
};

export const getSellerOrder = async (sellerId, orderId) => {
  const { order, isMine } = await findOrder(sellerId, orderId);
  return toSellerOrder(order, isMine);
};

/* ---------- moving orders along ---------- */

/**
 * Moves the seller's items in `order` to `status` (one step forward), or
 * throws if none can move. Changes `order` in memory; the caller saves it.
 */
const moveMyItems = (order, isMine, status, productId) => {
  const step = ORDER_STATUS_FLOW.indexOf(status);
  const previous = ORDER_STATUS_FLOW[step - 1];

  let items = order.items.filter(isMine);
  if (productId !== undefined) {
    items = items.filter((item) => String(item.product) === String(productId));
    if (items.length === 0) {
      throw new ApiError(404, "That product isn't one of yours in this order");
    }
  }

  const toMove = items.filter((item) => item.status === previous);
  if (toMove.length === 0) {
    if (items.every((item) => item.status === "cancelled")) {
      throw new ApiError(409, "This order was cancelled");
    }
    const already = items.every(
      (item) => ORDER_STATUS_FLOW.indexOf(item.status) >= step
    );
    throw new ApiError(
      409,
      already
        ? `Already ${status}`
        : `Only ${previous} items can be marked as ${status}`
    );
  }

  const now = new Date();
  for (const item of toMove) {
    item.status = status;
    if (status === "shipped") item.shippedAt = now;
    if (status === "delivered") item.deliveredAt = now;
  }
  order.status = orderStatusFromItems(order.items);
};

const isSaveConflict = (error) => error instanceof mongoose.Error.VersionError;

/**
 * Moves the seller's items one step: placed -> shipped -> delivered.
 * With productId, only that item; without it, every one of the seller's
 * items in the order that is one step behind `status`.
 */
export const advanceSellerOrder = async (
  sellerId,
  orderId,
  { status, productId }
) => {
  for (let attempt = 1; attempt <= MAX_SAVE_ATTEMPTS; attempt += 1) {
    const { order, isMine } = await findOrder(sellerId, orderId);
    moveMyItems(order, isMine, status, productId);

    try {
      await order.save();
      return toSellerOrder(order, isMine);
    } catch (error) {
      if (!isSaveConflict(error)) throw error;
    }
  }

  throw new ApiError(
    409,
    "This order was just updated. Please refresh and try again."
  );
};

/* ---------- dashboard ---------- */

/**
 * Order count, orders waiting to ship, and sales (items not cancelled)
 * for the seller dashboard.
 */
export const getSellerOrderStats = async (sellerId) => {
  const productIds = await findProductIds(sellerId);
  if (productIds.length === 0) return { orders: 0, toShip: 0, sales: 0 };

  const [stats] = await Order.aggregate([
    { $match: { "items.product": { $in: productIds } } },
    {
      $project: {
        items: {
          $filter: {
            input: "$items",
            cond: { $in: ["$$this.product", productIds] },
          },
        },
      },
    },
    {
      $project: {
        sales: {
          $sum: {
            $map: {
              input: "$items",
              in: {
                $cond: [
                  { $eq: ["$$this.status", "cancelled"] },
                  0,
                  { $multiply: ["$$this.price", "$$this.quantity"] },
                ],
              },
            },
          },
        },
        toShip: {
          $anyElementTrue: {
            $map: {
              input: "$items",
              in: { $eq: [{ $ifNull: ["$$this.status", "placed"] }, "placed"] },
            },
          },
        },
      },
    },
    {
      $group: {
        _id: null,
        orders: { $sum: 1 },
        toShip: { $sum: { $cond: ["$toShip", 1, 0] } },
        sales: { $sum: "$sales" },
      },
    },
  ]);

  return {
    orders: stats?.orders ?? 0,
    toShip: stats?.toShip ?? 0,
    sales: roundMoney(stats?.sales ?? 0),
  };
};
