import { MAX_ORDERS_PER_LIST } from "../constants.js";
import { Cart } from "../models/cart.model.js";
import { Order } from "../models/order.model.js";
import { ApiError } from "../utils/ApiError.js";
import { calculateTotals } from "../utils/priceTotals.js";
import { assertValidId } from "../utils/validateId.js";
import { releaseStock, reserveStock } from "./stock.service.js";

// The saved cart with its products, or a 400 if it can't be ordered
const getOrderableCart = async (userId) => {
  const cart = await Cart.findOne({ user: userId }).populate("items.product");
  if (!cart || cart.items.length === 0) {
    throw new ApiError(400, "Your cart is empty");
  }
  if (cart.items.some((item) => !item.product?.isActive)) {
    throw new ApiError(
      400,
      "An item in your cart is no longer available. Please remove it and try again."
    );
  }
  return cart;
};

/**
 * Checkout: turns the user's saved cart into an order.
 * 1. Check the cart has items that can still be bought
 * 2. Take the items out of stock
 * 3. Save the order with prices and totals calculated here
 * 4. Empty the cart
 */
export const placeOrder = async (userId, shippingAddress) => {
  const cart = await getOrderableCart(userId);
  const items = cart.items.map(({ product, quantity }) => ({
    product: product._id,
    title: product.title,
    image: product.image,
    price: product.price,
    quantity,
  }));

  await reserveStock(cart.items);

  let order;
  try {
    order = await Order.create({
      user: userId,
      items,
      shippingAddress,
      totals: calculateTotals(items),
    });
  } catch (error) {
    // Saving failed, so put the stock back
    await releaseStock(cart.items);
    throw error;
  }

  cart.items = [];
  await cart.save();
  return order;
};

/** The user's orders, newest first. Options: status, limit. */
export const listOrders = (
  userId,
  { status, limit = MAX_ORDERS_PER_LIST } = {}
) =>
  Order.find({ user: userId, ...(status && { status }) })
    .sort({ createdAt: -1 })
    .limit(limit);

/** One of the user's orders, or a 404. */
export const getOrder = async (userId, orderId) => {
  assertValidId(orderId, "order id");
  // Filtering by user means nobody can open someone else's order
  const order = await Order.findOne({ _id: orderId, user: userId });
  if (!order) throw new ApiError(404, "Order not found");
  return order;
};
