import mongoose from "mongoose";
import { MAX_QUANTITY_PER_ITEM } from "../constants.js";
import { Cart } from "../models/cart.model.js";
import { Product } from "../models/product.model.js";
import { ApiError } from "../utils/ApiError.js";
import { roundMoney } from "../utils/money.js";
import { calculateTotals } from "../utils/priceTotals.js";
import { getActiveProduct } from "./product.service.js";

/* ---------- small helpers ---------- */

const getOrCreateCart = async (userId) =>
  (await Cart.findOne({ user: userId })) ||
  (await Cart.create({ user: userId, items: [] }));

const findItem = (cart, productId) =>
  cart.items.find((item) => item.product.toString() === String(productId));

const setItem = (cart, productId, quantity) => {
  const existing = findItem(cart, productId);
  if (existing) existing.quantity = quantity;
  else cart.items.push({ product: productId, quantity });
};

const dropItem = (cart, productId) => {
  cart.items = cart.items.filter(
    (item) => item.product.toString() !== String(productId)
  );
};

// The most of one product a user can have in the cart
const maxAllowed = (product) => Math.min(product.stock, MAX_QUANTITY_PER_ITEM);

const getBuyableProduct = async (productId) => {
  const product = await getActiveProduct(productId);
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

/**
 * The cart as the API returns it: { items: [{ product, quantity, lineTotal }],
 * totals }. Products that were removed or hidden since being added are left
 * out.
 */
const buildCartView = async (cart) => {
  await cart.populate("items.product");

  const items = cart.items
    .filter((item) => item.product?.isActive)
    .map(({ product, quantity }) => ({
      product,
      quantity,
      lineTotal: roundMoney(product.price * quantity),
    }));

  const totals = calculateTotals(
    items.map(({ product, quantity }) => ({ price: product.price, quantity }))
  );

  return { items, totals };
};

const saveAndView = async (cart) => {
  await cart.save();
  return buildCartView(cart);
};

/* ---------- used by the cart routes and the assistant ----------
   Each one returns the cart view above. */

export const getCartView = async (userId) =>
  buildCartView(await getOrCreateCart(userId));

/** Same, but never creates a cart: null if the user doesn't have one yet. */
export const findCartView = async (userId) => {
  const cart = await Cart.findOne({ user: userId });
  return cart ? buildCartView(cart) : null;
};

/** Adds to the quantity already in the cart. */
export const addToCart = async (userId, productId, quantity) => {
  const product = await getBuyableProduct(productId);
  const cart = await getOrCreateCart(userId);

  const newQuantity = (findItem(cart, product._id)?.quantity ?? 0) + quantity;
  assertWithinLimit(product, newQuantity);
  setItem(cart, product._id, newQuantity);

  return saveAndView(cart);
};

/** Sets the quantity of an item in the cart; 0 removes it. */
export const setCartQuantity = async (userId, productId, quantity) => {
  const cart = await getOrCreateCart(userId);
  if (!findItem(cart, productId)) {
    throw new ApiError(404, "This item is not in your cart");
  }

  if (quantity === 0) {
    dropItem(cart, productId);
  } else {
    const product = await getBuyableProduct(productId);
    assertWithinLimit(product, quantity);
    setItem(cart, product._id, quantity);
  }

  return saveAndView(cart);
};

export const removeFromCart = async (userId, productId) => {
  const cart = await getOrCreateCart(userId);
  dropItem(cart, productId);
  return saveAndView(cart);
};

export const emptyCart = async (userId) => {
  const cart = await getOrCreateCart(userId);
  cart.items = [];
  return saveAndView(cart);
};

/**
 * Moves a guest cart ([{ productId, quantity }]) into the saved one.
 * Quantities are added together and quietly capped at what's in stock.
 * Unknown or out-of-stock products are skipped.
 */
export const mergeIntoCart = async (userId, guestItems) => {
  const cart = await getOrCreateCart(userId);

  const validItems = guestItems.filter((item) =>
    mongoose.isValidObjectId(item?.productId)
  );
  const products = await Product.find({
    _id: { $in: validItems.map((item) => item.productId) },
    isActive: true,
    stock: { $gt: 0 },
  });

  for (const product of products) {
    const guestItem = validItems.find(
      (item) => String(item.productId) === product._id.toString()
    );
    const guestQuantity = Number(guestItem?.quantity);
    if (!Number.isInteger(guestQuantity) || guestQuantity < 1) continue;

    const saved = findItem(cart, product._id)?.quantity ?? 0;
    setItem(
      cart,
      product._id,
      Math.min(saved + guestQuantity, maxAllowed(product))
    );
  }

  return saveAndView(cart);
};
