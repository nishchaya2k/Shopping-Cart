// Same rules as the backend (Backend/src/services/cart.service.js),
// so guests get the same messages as signed-in users.
export const MAX_QUANTITY_PER_ITEM = 10;

export const getMaxQuantity = (product) =>
  Math.min(product?.stock ?? MAX_QUANTITY_PER_ITEM, MAX_QUANTITY_PER_ITEM);

/** Returns an error message, or null if the quantity is allowed. */
export const getQuantityError = (product, quantity) => {
  if ((product?.stock ?? 1) <= 0) return `${product.title} is out of stock`;
  const limit = getMaxQuantity(product);
  if (quantity <= limit) return null;
  return limit < MAX_QUANTITY_PER_ITEM
    ? `Only ${limit} of ${product.title} left in stock`
    : `You can buy at most ${limit} of one item`;
};
