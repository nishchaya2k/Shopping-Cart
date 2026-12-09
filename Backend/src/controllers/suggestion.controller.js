import mongoose from "mongoose";
import { Product } from "../models/product.model.js";
import { Order } from "../models/order.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { pickSuggestions } from "../utils/suggestions.js";
import {
  DEFAULT_SUGGESTION_LIMIT,
  MAX_SUGGESTION_LIMIT,
} from "../constants.js";

/**
 * How often each other product was ordered together with the cart products.
 * Returns a Map: productId -> number of orders.
 */
const countBoughtWith = async (cartIds) => {
  const rows = await Order.aggregate([
    {
      $match: {
        "items.product": { $in: cartIds },
        status: { $ne: "cancelled" },
      },
    },
    { $unwind: "$items" },
    { $match: { "items.product": { $nin: cartIds } } },
    { $group: { _id: "$items.product", orders: { $sum: 1 } } },
  ]);
  return new Map(rows.map((row) => [String(row._id), row.orders]));
};

/**
 * GET /api/v1/products/suggestions?ids=<cart product ids>&limit=4
 * Products that go well with the cart, each with a short "reason".
 */
const getSuggestions = asyncHandler(async (req, res) => {
  const ids = String(req.query.ids ?? "")
    .split(",")
    .map((id) => id.trim())
    .filter(Boolean);
  if (!ids.length || !ids.every((id) => mongoose.isValidObjectId(id))) {
    throw new ApiError(400, "ids must be valid product ids");
  }
  const limit = Math.min(
    Math.max(Number(req.query.limit) || DEFAULT_SUGGESTION_LIMIT, 1),
    MAX_SUGGESTION_LIMIT
  );

  const cartIds = ids.map((id) => new mongoose.Types.ObjectId(id));
  const [cartProducts, candidates, boughtWith] = await Promise.all([
    Product.find({ _id: { $in: cartIds } }),
    // Anything not already in the cart that can be bought right now
    Product.find({ _id: { $nin: cartIds }, isActive: true, stock: { $gt: 0 } }),
    countBoughtWith(cartIds),
  ]);

  const suggestions = cartProducts.length
    ? pickSuggestions(candidates, cartProducts, boughtWith, limit)
    : [];

  return res
    .status(200)
    .json(
      new ApiResponse(200, suggestions, "Suggestions fetched successfully")
    );
});

export { getSuggestions };
