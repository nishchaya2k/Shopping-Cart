import { DEFAULT_RELATED_LIMIT, MAX_RELATED_LIMIT } from "../constants.js";
import {
  findRelatedProducts,
  getActiveProduct,
  listCategories,
  searchProducts,
} from "../services/product.service.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { toPositiveInt } from "../utils/parse.js";

/**
 * GET /api/v1/products
 * Query: category (comma separated), minPrice, maxPrice, q, sort, page, limit,
 *        ids (comma separated product ids, used by the wishlist)
 */
const getAllProducts = asyncHandler(async (req, res) => {
  const result = await searchProducts(req.query);

  return res
    .status(200)
    .json(new ApiResponse(200, result, "Products fetched successfully"));
});

/**
 * GET /api/v1/products/:productId
 */
const getProductById = asyncHandler(async (req, res) => {
  const product = await getActiveProduct(req.params.productId);

  return res
    .status(200)
    .json(new ApiResponse(200, product, "Product fetched successfully"));
});

/**
 * GET /api/v1/products/:productId/related?limit=4
 * Other products from the same category.
 */
const getRelatedProducts = asyncHandler(async (req, res) => {
  const product = await getActiveProduct(req.params.productId);
  const limit = Math.min(
    toPositiveInt(req.query.limit, DEFAULT_RELATED_LIMIT, "limit"),
    MAX_RELATED_LIMIT
  );
  const related = await findRelatedProducts(product, limit);

  return res
    .status(200)
    .json(
      new ApiResponse(200, related, "Related products fetched successfully")
    );
});

/**
 * GET /api/v1/categories
 * Every category with how many active products it has.
 */
const getCategories = asyncHandler(async (req, res) => {
  const categories = await listCategories();

  return res
    .status(200)
    .json(new ApiResponse(200, categories, "Categories fetched successfully"));
});

export { getAllProducts, getProductById, getRelatedProducts, getCategories };
