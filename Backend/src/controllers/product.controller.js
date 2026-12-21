import { assertValidId } from "../utils/validateId.js";
import { Product } from "../models/product.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { searchProducts, toPositiveInt } from "../utils/productSearch.js";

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

const findActiveProduct = async (productId) => {
  assertValidId(productId, "product id");
  const product = await Product.findOne({ _id: productId, isActive: true });
  if (!product) {
    throw new ApiError(404, "Product not found");
  }
  return product;
};

/**
 * GET /api/v1/products/:productId
 */
const getProductById = asyncHandler(async (req, res) => {
  const product = await findActiveProduct(req.params.productId);

  return res
    .status(200)
    .json(new ApiResponse(200, product, "Product fetched successfully"));
});

/**
 * GET /api/v1/products/:productId/related?limit=4
 * Other products from the same category.
 */
const getRelatedProducts = asyncHandler(async (req, res) => {
  const product = await findActiveProduct(req.params.productId);
  const limit = Math.min(toPositiveInt(req.query.limit, 8, "limit"), 20);

  const related = await Product.find({
    category: product.category,
    isActive: true,
    _id: { $ne: product._id },
  })
    .sort({ "rating.rate": -1, _id: 1 })
    .limit(limit);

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
  const categories = await Product.aggregate([
    { $match: { isActive: true } },
    { $group: { _id: "$category", count: { $sum: 1 } } },
    { $sort: { _id: 1 } },
    { $project: { _id: 0, name: "$_id", count: 1 } },
  ]);

  return res
    .status(200)
    .json(new ApiResponse(200, categories, "Categories fetched successfully"));
});

export { getAllProducts, getProductById, getRelatedProducts, getCategories };
