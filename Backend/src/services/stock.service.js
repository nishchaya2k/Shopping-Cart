import { Product } from "../models/product.model.js";
import { ApiError } from "../utils/ApiError.js";

/**
 * Takes items out of stock: [{ product, quantity }].
 *
 * Each update only succeeds if there is still enough stock, so two people
 * buying the last item at the same moment can't both get it. If any item
 * fails, everything already taken is put back and an error is thrown.
 */
export const reserveStock = async (items) => {
  const reserved = [];

  for (const { product, quantity } of items) {
    const result = await Product.updateOne(
      { _id: product._id, isActive: true, stock: { $gte: quantity } },
      { $inc: { stock: -quantity } }
    );

    if (result.modifiedCount === 0) {
      await releaseStock(reserved);
      const fresh = await Product.findById(product._id);
      throw new ApiError(
        409,
        fresh?.stock > 0
          ? `Only ${fresh.stock} of ${product.title} left in stock. Please update your cart.`
          : `${product.title} is out of stock. Please remove it from your cart.`
      );
    }
    reserved.push({ product, quantity });
  }
};

/** Puts items back into stock: [{ product, quantity }]. */
export const releaseStock = async (items) => {
  for (const { product, quantity } of items) {
    await Product.updateOne(
      { _id: product._id },
      { $inc: { stock: quantity } }
    );
  }
};
