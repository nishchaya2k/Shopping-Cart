import mongoose from "mongoose";
import { assertValidId } from "../utils/validateId.js";
import { Product } from "../models/product.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import {
  DEFAULT_PAGE_LIMIT,
  MAX_PAGE_LIMIT,
  PRODUCT_SORT_OPTIONS,
} from "../constants.js";

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const toNumber = (value, name) => {
  if (value === undefined || value === "") return undefined;
  const num = Number(value);
  if (Number.isNaN(num) || num < 0) {
    throw new ApiError(400, `${name} must be a positive number`);
  }
  return num;
};

const toPositiveInt = (value, fallback, name) => {
  if (value === undefined || value === "") return fallback;
  const num = Number(value);
  if (!Number.isInteger(num) || num < 1) {
    throw new ApiError(400, `${name} must be a whole number of 1 or more`);
  }
  return num;
};

/**
 * GET /api/v1/products
 * Query: category (comma separated), gender, minPrice, maxPrice, q, sort, page, limit,
 *        ids (comma separated product ids, used by the wishlist)
 */
const getAllProducts = asyncHandler(async (req, res) => {
  const {
    category,
    gender,
    minPrice,
    maxPrice,
    q,
    ids,
    sort = "featured",
  } = req.query;

  const filter = { isActive: true };

  if (ids) {
    const idList = String(ids)
      .split(",")
      .map((id) => id.trim())
      .filter(Boolean);
    if (idList.some((id) => !mongoose.isValidObjectId(id))) {
      throw new ApiError(400, "ids must be valid product ids");
    }
    filter._id = { $in: idList };
  }

  if (category) {
    const categories = String(category)
      .split(",")
      .map((c) => c.trim().toLowerCase())
      .filter(Boolean);
    if (categories.length) filter.category = { $in: categories };
  }

  if (gender) filter.gender = String(gender).toLowerCase();

  const min = toNumber(minPrice, "minPrice");
  const max = toNumber(maxPrice, "maxPrice");
  if (min !== undefined && max !== undefined && min > max) {
    throw new ApiError(400, "minPrice cannot be greater than maxPrice");
  }
  if (min !== undefined || max !== undefined) {
    filter.price = {};
    if (min !== undefined) filter.price.$gte = min;
    if (max !== undefined) filter.price.$lte = max;
  }

  const search = String(q ?? "").trim();
  if (search) {
    const regex = new RegExp(escapeRegex(search), "i");
    filter.$or = [
      { title: regex },
      { description: regex },
      { category: regex },
      { brand: regex },
      { color: regex },
      { material: regex },
      { tags: regex },
      { occasions: regex },
    ];
  }

  const sortBy = PRODUCT_SORT_OPTIONS[sort];
  if (!sortBy) {
    throw new ApiError(
      400,
      `sort must be one of: ${Object.keys(PRODUCT_SORT_OPTIONS).join(", ")}`
    );
  }

  const page = toPositiveInt(req.query.page, 1, "page");
  const limit = Math.min(
    toPositiveInt(req.query.limit, DEFAULT_PAGE_LIMIT, "limit"),
    MAX_PAGE_LIMIT
  );

  const [products, total] = await Promise.all([
    Product.find(filter)
      .sort(sortBy)
      .skip((page - 1) * limit)
      .limit(limit),
    Product.countDocuments(filter),
  ]);

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        products,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      },
      "Products fetched successfully"
    )
  );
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
