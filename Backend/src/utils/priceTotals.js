import {
  FREE_SHIPPING_THRESHOLD,
  SHIPPING_FEE,
  TAX_RATE,
} from "../constants.js";

const round = (value) => Math.round(value * 100) / 100;

/**
 * Totals for a list of { price, quantity } lines.
 * Used by the cart now, and by checkout later, so both always agree.
 */
export const calculateTotals = (lines) => {
  const itemCount = lines.reduce((sum, line) => sum + line.quantity, 0);
  const subtotal = round(
    lines.reduce((sum, line) => sum + line.price * line.quantity, 0)
  );
  const shipping =
    subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;
  const tax = round(subtotal * TAX_RATE);
  const total = round(subtotal + shipping + tax);

  return { itemCount, subtotal, shipping, tax, total };
};
