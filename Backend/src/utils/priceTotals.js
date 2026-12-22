import {
  FREE_SHIPPING_THRESHOLD,
  SHIPPING_FEE,
  TAX_RATE,
} from "../constants.js";
import { countItems, roundMoney, sumLines } from "./money.js";

/**
 * Totals for a list of { price, quantity } lines.
 * Used by the cart and by checkout, so both always agree.
 */
export const calculateTotals = (lines) => {
  const subtotal = sumLines(lines);
  const shipping =
    subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;
  const tax = roundMoney(subtotal * TAX_RATE);
  const total = roundMoney(subtotal + shipping + tax);

  return { itemCount: countItems(lines), subtotal, shipping, tax, total };
};
