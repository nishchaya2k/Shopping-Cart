import {
  DEFAULT_PAGE_LIMIT,
  MAX_PAGE_LIMIT,
  PRODUCT_SORT_OPTIONS,
} from "../constants.js";
import { Product } from "../models/product.model.js";
import { ApiError } from "../utils/ApiError.js";
import {
  toList,
  toNumber,
  toPositiveInt,
  toProductIds,
  toText,
} from "../utils/parse.js";
import { assertValidId } from "../utils/validateId.js";

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const buildPriceFilter = (minPrice, maxPrice) => {
  const min = toNumber(minPrice, "minPrice");
  const max = toNumber(maxPrice, "maxPrice");
  if (min !== undefined && max !== undefined && min > max) {
    throw new ApiError(400, "minPrice cannot be greater than maxPrice");
  }
  if (min === undefined && max === undefined) return undefined;
  return {
    ...(min !== undefined && { $gte: min }),
    ...(max !== undefined && { $lte: max }),
  };
};

const buildSearchFilter = ({ ids, category, minPrice, maxPrice, q }) => {
  const filter = { isActive: true };

  if (ids) filter._id = { $in: toProductIds(ids) };

  const categories = toList(category).map((name) => name.toLowerCase());
  if (categories.length) filter.category = { $in: categories };

  const price = buildPriceFilter(minPrice, maxPrice);
  if (price) filter.price = price;

  const search = toText(q);
  if (search) {
    const regex = new RegExp(escapeRegex(search), "i");
    filter.$or = [
      { title: regex },
      { description: regex },
      { category: regex },
    ];
  }

  return filter;
};

/**
 * Finds active products. Used by GET /api/v1/products and by the shopping
 * assistant, so both search the same way.
 *
 * Options (all optional, strings or numbers): category (comma separated),
 * minPrice, maxPrice, q, sort, page, limit, ids (comma separated product ids)
 * Returns { products, pagination }. Bad input throws a 400 ApiError.
 */
export const searchProducts = async (options = {}) => {
  const filter = buildSearchFilter(options);

  const sortBy = PRODUCT_SORT_OPTIONS[options.sort ?? "featured"];
  if (!sortBy) {
    throw new ApiError(
      400,
      `sort must be one of: ${Object.keys(PRODUCT_SORT_OPTIONS).join(", ")}`
    );
  }

  const page = toPositiveInt(options.page, 1, "page");
  const limit = Math.min(
    toPositiveInt(options.limit, DEFAULT_PAGE_LIMIT, "limit"),
    MAX_PAGE_LIMIT
  );

  const [products, total] = await Promise.all([
    Product.find(filter)
      .sort(sortBy)
      .skip((page - 1) * limit)
      .limit(limit),
    Product.countDocuments(filter),
  ]);

  return {
    products,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  };
};

/** One product that is still for sale, or a 404. */
export const getActiveProduct = async (productId) => {
  assertValidId(productId, "product id");
  const product = await Product.findOne({ _id: productId, isActive: true });
  if (!product) throw new ApiError(404, "Product not found");
  return product;
};

/** Other products from the same category, best rated first. */
export const findRelatedProducts = (product, limit) =>
  Product.find({
    category: product.category,
    isActive: true,
    _id: { $ne: product._id },
  })
    .sort({ "rating.rate": -1, _id: 1 })
    .limit(limit);

/** Every category with how many active products it has: [{ name, count }]. */
export const listCategories = () =>
  Product.aggregate([
    { $match: { isActive: true } },
    { $group: { _id: "$category", count: { $sum: 1 } } },
    { $sort: { _id: 1 } },
    { $project: { _id: 0, name: "$_id", count: 1 } },
  ]);
