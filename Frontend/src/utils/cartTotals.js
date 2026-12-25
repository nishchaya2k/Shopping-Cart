// Same rules as the backend (Backend/src/utils/priceTotals.js). The server
// recalculates at checkout, so these numbers are only for showing the cart.
export const FREE_SHIPPING_THRESHOLD = 50;
export const SHIPPING_FEE = 5.99;
export const TAX_RATE = 0.08;

/** Would this product ship free even if it's the only thing ordered? */
export const hasFreeShipping = (product) =>
  product.price >= FREE_SHIPPING_THRESHOLD;

const roundToCents = (value) => Math.round(value * 100) / 100;

/** cart: [{ item: product, quantity }] */
export const calculateTotals = (cart) => {
  const itemCount = cart.reduce((sum, entry) => sum + entry.quantity, 0);
  const subtotal = roundToCents(
    cart.reduce((sum, entry) => sum + entry.item.price * entry.quantity, 0),
  );
  const shipping =
    subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;
  const tax = roundToCents(subtotal * TAX_RATE);
  const total = roundToCents(subtotal + shipping + tax);
  return { itemCount, subtotal, shipping, tax, total };
};
