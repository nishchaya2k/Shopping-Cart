// Same rules as the backend (Backend/src/utils/priceTotals.js). The server
// recalculates at checkout, so these numbers are only for showing the cart.
export const FREE_SHIPPING_THRESHOLD = 50;
export const SHIPPING_FEE = 5.99;
export const TAX_RATE = 0.08;

/** Would this product ship free even if it's the only thing ordered? */
export const shipsFree = (product) => product.price >= FREE_SHIPPING_THRESHOLD;

const round = (value) => Math.round(value * 100) / 100;

/** cart: [{ item: product, quantity }] */
export const calculateTotals = (cart) => {
  const itemCount = cart.reduce((sum, c) => sum + c.quantity, 0);
  const subtotal = round(
    cart.reduce((sum, c) => sum + c.item.price * c.quantity, 0),
  );
  const shipping =
    subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;
  const tax = round(subtotal * TAX_RATE);
  const total = round(subtotal + shipping + tax);
  return { itemCount, subtotal, shipping, tax, total };
};
