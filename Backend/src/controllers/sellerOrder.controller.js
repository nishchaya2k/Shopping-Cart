import mongoose from "mongoose";
import { Order } from "../models/order.model.js";
import { Product } from "../models/product.model.js";
import { ORDER_STATUS_FLOW } from "../constants.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { nextStatus, orderStatusFromItems } from "../utils/orderStatus.js";
import { assertValidId } from "../utils/validateId.js";

/**
 * Ids of every product this seller has added, deleted ones included, so
 * orders for a product the seller has since removed still show up.
 */
const myProductIds = (sellerId) =>
  Product.distinct("_id", { seller: sellerId });

const isMine = (productIds) => {
  const ids = new Set(productIds.map(String));
  return (item) => ids.has(String(item.product));
};

/**
 * What a seller sees of an order: only their own items, their share of the
 * money, and where to ship. Other sellers' items and the buyer's account
 * are left out.
 */
const toSellerOrder = (order, mine) => {
  const items = order.items.filter(mine).map((item) => ({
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
    totals: {
      itemCount: counted.reduce((sum, item) => sum + item.quantity, 0),
      subtotal:
        Math.round(
          counted.reduce((sum, item) => sum + item.price * item.quantity, 0) *
            100
        ) / 100,
    },
  };
};

// One order that has at least one of this seller's items, or 404
const findMyOrder = async (req) => {
  assertValidId(req.params.orderId, "order id");
  const productIds = await myProductIds(req.user._id);
  const order = await Order.findOne({
    _id: req.params.orderId,
    "items.product": { $in: productIds },
  });
  if (!order) throw new ApiError(404, "Order not found");
  return { order, mine: isMine(productIds) };
};

/**
 * GET /api/v1/seller/orders  (sellers only)
 * Query: status = placed | shipped | delivered (orders with items in that status)
 * Orders that contain the seller's products, newest first.
 */
const getSellerOrders = asyncHandler(async (req, res) => {
  const { status } = req.query;
  if (status && !ORDER_STATUS_FLOW.includes(status)) {
    throw new ApiError(
      400,
      `Status must be one of: ${ORDER_STATUS_FLOW.join(", ")}`
    );
  }

  const productIds = await myProductIds(req.user._id);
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

  const orders = await Order.find(filter).sort({ createdAt: -1 }).limit(50);
  const mine = isMine(productIds);

  return res.status(200).json(
    new ApiResponse(
      200,
      orders.map((order) => toSellerOrder(order, mine)),
      "Your orders fetched"
    )
  );
});

/** GET /api/v1/seller/orders/:orderId  (sellers only) */
const getSellerOrderById = asyncHandler(async (req, res) => {
  const { order, mine } = await findMyOrder(req);

  return res
    .status(200)
    .json(new ApiResponse(200, toSellerOrder(order, mine), "Order fetched"));
});

/**
 * Moves the seller's items in `order` to `status` (one step forward), or
 * throws if none can move. Changes `order` in memory; the caller saves it.
 */
const moveMyItems = (order, mine, status, productId) => {
  const step = ORDER_STATUS_FLOW.indexOf(status);
  const previous = ORDER_STATUS_FLOW[step - 1];

  let items = order.items.filter(mine);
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

// Tries again if another seller saved the same order in between
const MAX_SAVE_ATTEMPTS = 3;

/**
 * PATCH /api/v1/seller/orders/:orderId  (sellers only)
 * Body: { status: "shipped" | "delivered", productId? }
 *
 * Moves the seller's items one step: placed -> shipped -> delivered.
 * With productId, only that item; without it, every one of the seller's
 * items in the order that is one step behind `status`.
 */
const updateSellerOrderStatus = asyncHandler(async (req, res) => {
  const status = String(req.body?.status ?? "");
  const { productId } = req.body ?? {};

  if (ORDER_STATUS_FLOW.indexOf(status) < 1) {
    throw new ApiError(
      400,
      `Status must be one of: ${ORDER_STATUS_FLOW.slice(1).join(", ")}`
    );
  }
  if (productId !== undefined) assertValidId(productId, "product id");

  for (let attempt = 1; ; attempt++) {
    const { order, mine } = await findMyOrder(req);
    moveMyItems(order, mine, status, productId);

    try {
      await order.save();
    } catch (error) {
      const conflict = error instanceof mongoose.Error.VersionError;
      if (conflict && attempt < MAX_SAVE_ATTEMPTS) continue;
      if (conflict) {
        throw new ApiError(
          409,
          "This order was just updated. Please refresh and try again."
        );
      }
      throw error;
    }

    return res
      .status(200)
      .json(
        new ApiResponse(200, toSellerOrder(order, mine), `Marked as ${status}`)
      );
  }
});

/**
 * Order count, orders waiting to ship, and sales (items not cancelled)
 * for the seller dashboard.
 */
const getSellerOrderStats = async (sellerId) => {
  const productIds = await myProductIds(sellerId);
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
    sales: Math.round((stats?.sales ?? 0) * 100) / 100,
  };
};

export {
  getSellerOrders,
  getSellerOrderById,
  updateSellerOrderStatus,
  getSellerOrderStats,
};
