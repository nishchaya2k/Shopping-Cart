import { Cart } from "../models/cart.model.js";
import { calculateTotals } from "./priceTotals.js";

export const getOrCreateCart = async (userId) =>
  (await Cart.findOne({ user: userId })) ||
  (await Cart.create({ user: userId, items: [] }));

/**
 * The cart as the API returns it: { items: [{ product, quantity, lineTotal }],
 * totals }. Products that were removed or hidden since being added are left
 * out. Used by the cart routes and by the shopping assistant.
 */
export const buildCartView = async (cart) => {
  await cart.populate("items.product");

  const items = cart.items
    .filter((item) => item.product?.isActive)
    .map((item) => ({
      product: item.product,
      quantity: item.quantity,
      lineTotal: Math.round(item.product.price * item.quantity * 100) / 100,
    }));

  const totals = calculateTotals(
    items.map((item) => ({
      price: item.product.price,
      quantity: item.quantity,
    }))
  );

  return { items, totals };
};
