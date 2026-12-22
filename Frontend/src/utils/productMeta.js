/**
 * Display helpers for product fields that come from the backend
 * (discountPercent, compareAtPrice, stockStatus, isNewArrival, rating).
 */

const STOCK_STATES = {
  in_stock: { label: "In Stock", tone: "success" },
  low_stock: { label: "Low Stock", tone: "warning" },
  out_of_stock: { label: "Out of Stock", tone: "danger" },
};

export const getDiscountPercent = (product) => product?.discountPercent ?? 0;

export const getOriginalPrice = (product) => {
  const original = product?.compareAtPrice;
  if (!original || original <= product.price) return null;
  return original;
};

/**
 * @returns {{ label: string, tone: "success" | "warning" | "danger" }}
 */
export const getStockState = (product) =>
  STOCK_STATES[product?.stockStatus] ?? STOCK_STATES.in_stock;

export const isOutOfStock = (product) =>
  product?.stockStatus === "out_of_stock";

export const isNewArrival = (product) => Boolean(product?.isNewArrival);
export const isBestseller = (product) => (product?.rating?.rate ?? 0) >= 4.5;
