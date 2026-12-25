import {
  addToCart,
  emptyCart,
  getCartView,
  mergeIntoCart,
  removeFromCart,
  setCartQuantity,
} from "../services/cart.service.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const readQuantity = (value, min) => {
  const quantity = Number(value);
  if (!Number.isInteger(quantity) || quantity < min) {
    throw new ApiError(
      400,
      `quantity must be a whole number of ${min} or more`
    );
  }
  return quantity;
};

// Every cart route answers with the whole cart: items and totals
const sendCart = (res, cart, message) =>
  res.status(200).json(new ApiResponse(200, cart, message));

/** GET /api/v1/cart */
const getCart = asyncHandler(async (req, res) => {
  const cart = await getCartView(req.user._id);
  return sendCart(res, cart, "Cart fetched");
});

/**
 * POST /api/v1/cart/items
 * Body: { productId, quantity = 1 }. Adds to the quantity already in the cart.
 */
const addItem = asyncHandler(async (req, res) => {
  const quantity = readQuantity(req.body?.quantity ?? 1, 1);
  const cart = await addToCart(req.user._id, req.body?.productId, quantity);
  return sendCart(res, cart, "Added to cart");
});

/**
 * PATCH /api/v1/cart/items/:productId
 * Body: { quantity }. Sets the quantity; 0 removes the item.
 */
const updateItem = asyncHandler(async (req, res) => {
  const quantity = readQuantity(req.body?.quantity, 0);
  const cart = await setCartQuantity(
    req.user._id,
    req.params.productId,
    quantity
  );
  return sendCart(res, cart, "Cart updated");
});

/** DELETE /api/v1/cart/items/:productId */
const removeItem = asyncHandler(async (req, res) => {
  const cart = await removeFromCart(req.user._id, req.params.productId);
  return sendCart(res, cart, "Removed from cart");
});

/** DELETE /api/v1/cart */
const clearCart = asyncHandler(async (req, res) => {
  const cart = await emptyCart(req.user._id);
  return sendCart(res, cart, "Cart cleared");
});

/**
 * POST /api/v1/cart/merge
 * Body: { items: [{ productId, quantity }] }
 * Called right after sign in, to move the guest cart into the saved cart.
 */
const mergeCart = asyncHandler(async (req, res) => {
  const guestItems = Array.isArray(req.body?.items) ? req.body.items : [];
  const cart = await mergeIntoCart(req.user._id, guestItems);
  return sendCart(res, cart, "Cart merged");
});

export { getCart, addItem, updateItem, removeItem, clearCart, mergeCart };
