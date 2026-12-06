import mongoose from "mongoose";
import { Cart } from "../models/cart.model.js";
import { Product } from "../models/product.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { calculateTotals } from "../utils/priceTotals.js";
import { MAX_QUANTITY_PER_ITEM } from "../constants.js";

/* ---------- small helpers ---------- */

const getOrCreateCart = async (userId) =>
  (await Cart.findOne({ user: userId })) ||
  (await Cart.create({ user: userId, items: [] }));

// The most of one product a user can have in the cart
const maxAllowed = (product) => Math.min(product.stock, MAX_QUANTITY_PER_ITEM);

const parseQuantity = (value, { allowZero = false } = {}) => {
  const quantity = Number(value);
  const min = allowZero ? 0 : 1;
  if (!Number.isInteger(quantity) || quantity < min) {
    throw new ApiError(
      400,
      `quantity must be a whole number of ${min} or more`
    );
  }
  return quantity;
};

const findBuyableProduct = async (productId) => {
  if (!mongoose.isValidObjectId(productId)) {
    throw new ApiError(400, "Invalid product id");
  }
  const product = await Product.findOne({ _id: productId, isActive: true });
  if (!product) {
    throw new ApiError(404, "Product not found");
  }
  if (product.stock <= 0) {
    throw new ApiError(400, `${product.title} is out of stock`);
  }
  return product;
};

const assertWithinLimit = (product, quantity) => {
  const limit = maxAllowed(product);
  if (quantity > limit) {
    throw new ApiError(
      400,
      limit < MAX_QUANTITY_PER_ITEM
        ? `Only ${limit} of ${product.title} left in stock`
        : `You can buy at most ${limit} of one item`
    );
  }
};

const findItem = (cart, productId) =>
  cart.items.find((item) => item.product.toString() === String(productId));

// Sends the cart with full product details and server-calculated totals.
// Products that were removed or hidden since being added are left out.
const sendCart = async (res, cart, message, statusCode = 200) => {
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

  return res
    .status(statusCode)
    .json(new ApiResponse(statusCode, { items, totals }, message));
};

/* ---------- route handlers ---------- */

/** GET /api/v1/cart */
const getCart = asyncHandler(async (req, res) => {
  const cart = await getOrCreateCart(req.user._id);
  return sendCart(res, cart, "Cart fetched");
});

/**
 * POST /api/v1/cart/items
 * Body: { productId, quantity = 1 }. Adds to the quantity already in the cart.
 */
const addItem = asyncHandler(async (req, res) => {
  const { productId } = req.body ?? {};
  const quantity = parseQuantity(req.body?.quantity ?? 1);
  const product = await findBuyableProduct(productId);

  const cart = await getOrCreateCart(req.user._id);
  const existing = findItem(cart, product._id);
  const newQuantity = (existing?.quantity ?? 0) + quantity;
  assertWithinLimit(product, newQuantity);

  if (existing) existing.quantity = newQuantity;
  else cart.items.push({ product: product._id, quantity });

  await cart.save();
  return sendCart(res, cart, "Added to cart");
});

/**
 * PATCH /api/v1/cart/items/:productId
 * Body: { quantity }. Sets the quantity; 0 removes the item.
 */
const updateItem = asyncHandler(async (req, res) => {
  const quantity = parseQuantity(req.body?.quantity, { allowZero: true });
  const cart = await getOrCreateCart(req.user._id);
  const item = findItem(cart, req.params.productId);

  if (!item) {
    throw new ApiError(404, "This item is not in your cart");
  }

  if (quantity === 0) {
    cart.items = cart.items.filter((i) => i !== item);
  } else {
    const product = await findBuyableProduct(req.params.productId);
    assertWithinLimit(product, quantity);
    item.quantity = quantity;
  }

  await cart.save();
  return sendCart(res, cart, "Cart updated");
});

/** DELETE /api/v1/cart/items/:productId */
const removeItem = asyncHandler(async (req, res) => {
  const cart = await getOrCreateCart(req.user._id);
  cart.items = cart.items.filter(
    (item) => item.product.toString() !== req.params.productId
  );
  await cart.save();
  return sendCart(res, cart, "Removed from cart");
});

/** DELETE /api/v1/cart */
const clearCart = asyncHandler(async (req, res) => {
  const cart = await getOrCreateCart(req.user._id);
  cart.items = [];
  await cart.save();
  return sendCart(res, cart, "Cart cleared");
});

/**
 * POST /api/v1/cart/merge
 * Body: { items: [{ productId, quantity }] }
 * Called right after sign in, to move the guest cart into the saved cart.
 * Quantities are added together and quietly capped at what's in stock.
 * Unknown or out-of-stock products are skipped.
 */
const mergeCart = asyncHandler(async (req, res) => {
  const guestItems = Array.isArray(req.body?.items) ? req.body.items : [];
  const cart = await getOrCreateCart(req.user._id);

  const validIds = guestItems
    .map((item) => item?.productId)
    .filter((id) => mongoose.isValidObjectId(id));
  const products = await Product.find({
    _id: { $in: validIds },
    isActive: true,
    stock: { $gt: 0 },
  });

  for (const product of products) {
    const guestItem = guestItems.find(
      (item) => String(item.productId) === product._id.toString()
    );
    const guestQuantity = Number(guestItem.quantity);
    if (!Number.isInteger(guestQuantity) || guestQuantity < 1) continue;

    const existing = findItem(cart, product._id);
    const quantity = Math.min(
      (existing?.quantity ?? 0) + guestQuantity,
      maxAllowed(product)
    );

    if (existing) existing.quantity = quantity;
    else cart.items.push({ product: product._id, quantity });
  }

  await cart.save();
  return sendCart(res, cart, "Cart merged");
});

export { getCart, addItem, updateItem, removeItem, clearCart, mergeCart };
