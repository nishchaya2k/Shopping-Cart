import mongoose from "mongoose";
import { Product } from "../../models/product.model.js";

/** How many results a search or order list returns unless asked otherwise. */
export const DEFAULT_RESULTS = 5;

/** The model's `limit` as a whole number from 1 to `max`. */
export const clampLimit = (value, max) =>
  Math.min(Math.max(parseInt(value, 10) || DEFAULT_RESULTS, 1), max);

/** Active products by id, in the order asked for. Unknown ids are skipped. */
export const findActiveProducts = async (ids) => {
  const valid = ids.filter((id) => mongoose.isValidObjectId(id));
  const products = await Product.find({ _id: { $in: valid }, isActive: true });
  // Keep the order the model asked for
  return valid
    .map((id) => products.find((p) => p.id === String(id)))
    .filter(Boolean);
};
