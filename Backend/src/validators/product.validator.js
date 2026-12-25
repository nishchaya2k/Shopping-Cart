import { ApiError } from "../utils/ApiError.js";
import { toText } from "../utils/parse.js";

/**
 * Reads and checks the seller's product form, or throws a 400.
 * Body: title, description, category, price, compareAtPrice (optional), stock
 */
export const readProductForm = (body = {}) => {
  const product = {
    title: toText(body.title),
    description: toText(body.description),
    category: toText(body.category).toLowerCase(),
    price: Number(body.price),
    compareAtPrice: toText(body.compareAtPrice)
      ? Number(body.compareAtPrice)
      : null,
    stock: Number(body.stock),
  };

  if (!product.title || !product.category) {
    throw new ApiError(400, "Title and category are required");
  }
  if (!(product.price > 0)) {
    throw new ApiError(400, "Price must be more than 0");
  }
  if (
    product.compareAtPrice !== null &&
    !(product.compareAtPrice > product.price)
  ) {
    throw new ApiError(400, "Original price must be higher than the price");
  }
  if (!Number.isInteger(product.stock) || product.stock < 0) {
    throw new ApiError(400, "Stock must be a whole number, 0 or more");
  }
  return product;
};
