import mongoose from "mongoose";
import { Cart } from "../models/cart.model.js";
import { Order } from "../models/order.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { calculateTotals } from "../utils/priceTotals.js";
import { releaseStock, reserveStock } from "../utils/stock.js";

const REQUIRED_ADDRESS_FIELDS = [
  "fullName",
  "line1",
  "city",
  "postalCode",
  "country",
];

// Returns a clean address object, or throws a 400 listing what's missing
const readAddress = (body) => {
  const input = body?.shippingAddress ?? {};
  const address = {};
  for (const field of [...REQUIRED_ADDRESS_FIELDS, "phone"]) {
    address[field] = String(input[field] ?? "").trim();
  }

  const missing = REQUIRED_ADDRESS_FIELDS.filter((field) => !address[field]);
  if (missing.length) {
    throw new ApiError(
      400,
      `Shipping address is missing: ${missing.join(", ")}`
    );
  }
  return address;
};

/**
 * POST /api/v1/orders
 * Body: { shippingAddress: { fullName, line1, city, postalCode, country, phone? } }
 *
 * Checkout: turns the user's saved cart into an order.
 * 1. Check the cart has items that can still be bought
 * 2. Take the items out of stock
 * 3. Save the order with prices and totals calculated here
 * 4. Empty the cart
 */
const placeOrder = asyncHandler(async (req, res) => {
  const shippingAddress = readAddress(req.body);

  const cart = await Cart.findOne({ user: req.user._id }).populate(
    "items.product"
  );
  if (!cart || cart.items.length === 0) {
    throw new ApiError(400, "Your cart is empty");
  }

  const unavailable = cart.items.find((item) => !item.product?.isActive);
  if (unavailable) {
    throw new ApiError(
      400,
      "An item in your cart is no longer available. Please remove it and try again."
    );
  }

  await reserveStock(cart.items);

  let order;
  try {
    order = await Order.create({
      user: req.user._id,
      items: cart.items.map(({ product, quantity }) => ({
        product: product._id,
        title: product.title,
        image: product.image,
        price: product.price,
        quantity,
      })),
      shippingAddress,
      totals: calculateTotals(
        cart.items.map(({ product, quantity }) => ({
          price: product.price,
          quantity,
        }))
      ),
    });
  } catch (error) {
    // Saving failed, so put the stock back
    await releaseStock(cart.items);
    throw error;
  }

  cart.items = [];
  await cart.save();

  return res
    .status(201)
    .json(new ApiResponse(201, order, "Order placed successfully"));
});

/** GET /api/v1/orders  - the signed-in user's orders, newest first */
const getMyOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.user._id })
    .sort({ createdAt: -1 })
    .limit(50);

  return res
    .status(200)
    .json(new ApiResponse(200, orders, "Orders fetched successfully"));
});

/** GET /api/v1/orders/:orderId  - one of the signed-in user's orders */
const getOrderById = asyncHandler(async (req, res) => {
  const { orderId } = req.params;
  if (!mongoose.isValidObjectId(orderId)) {
    throw new ApiError(400, "Invalid order id");
  }

  // Filtering by user means nobody can open someone else's order
  const order = await Order.findOne({ _id: orderId, user: req.user._id });
  if (!order) {
    throw new ApiError(404, "Order not found");
  }

  return res
    .status(200)
    .json(new ApiResponse(200, order, "Order fetched successfully"));
});

export { placeOrder, getMyOrders, getOrderById };
