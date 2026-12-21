import mongoose from "mongoose";
import { Product } from "../models/product.model.js";
import { ApiError } from "./ApiError.js";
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

export const toPositiveInt = (value, fallback, name) => {
  if (value === undefined || value === "") return fallback;
  const num = Number(value);
  if (!Number.isInteger(num) || num < 1) {
    throw new ApiError(400, `${name} must be a whole number of 1 or more`);
  }
  return num;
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
  const { category, minPrice, maxPrice, q, ids, sort = "featured" } = options;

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
    ];
  }

  const sortBy = PRODUCT_SORT_OPTIONS[sort];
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
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};
