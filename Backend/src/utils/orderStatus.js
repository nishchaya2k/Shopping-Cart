import { ORDER_STATUS_FLOW } from "../constants.js";

/** "placed" -> "shipped" -> "delivered" -> null. null for "cancelled" too. */
export const nextStatus = (status) => {
  const index = ORDER_STATUS_FLOW.indexOf(status);
  if (index === -1) return null;
  return ORDER_STATUS_FLOW[index + 1] ?? null;
};

/**
 * One status for a group of items: the least far along of them.
 * Cancelled items are left out; if every item is cancelled, it's "cancelled".
 * e.g. [shipped, delivered] -> "shipped", [delivered, delivered] -> "delivered"
 */
export const orderStatusFromItems = (items) => {
  const steps = items
    .map((item) => ORDER_STATUS_FLOW.indexOf(item.status ?? "placed"))
    .filter((index) => index !== -1);
  if (steps.length === 0) return "cancelled";
  return ORDER_STATUS_FLOW[Math.min(...steps)];
};
