import {
  DEFAULT_SUGGESTION_LIMIT,
  MAX_SUGGESTION_LIMIT,
} from "../constants.js";
import { suggestForCart } from "../services/suggestion.service.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { toProductIds } from "../utils/parse.js";

/**
 * GET /api/v1/products/suggestions?ids=<cart product ids>&limit=4
 * Products that go well with the cart, each with a short "reason".
 */
const getSuggestions = asyncHandler(async (req, res) => {
  const ids = toProductIds(req.query.ids);
  if (!ids.length) throw new ApiError(400, "ids must be valid product ids");

  const limit = Math.min(
    Math.max(Number(req.query.limit) || DEFAULT_SUGGESTION_LIMIT, 1),
    MAX_SUGGESTION_LIMIT
  );
  const suggestions = await suggestForCart(ids, limit);

  return res
    .status(200)
    .json(
      new ApiResponse(200, suggestions, "Suggestions fetched successfully")
    );
});

export { getSuggestions };
