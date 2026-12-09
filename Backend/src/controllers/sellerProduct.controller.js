import crypto from "node:crypto";
import { Product } from "../models/product.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { assertValidId } from "../utils/validateId.js";
import { uploadOnCloudinary } from "../utils/cloudinary.js";

const text = (value) => String(value ?? "").trim();

// "Cotton Shirt" -> "cotton-shirt-3f9a1c" (the random end keeps slugs unique)
const makeSlug = (title) =>
  `${title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60)}-${crypto.randomBytes(3).toString("hex")}`;

/**
 * Reads and checks the product form fields.
 * Body: title, description, category, price, compareAtPrice (optional), stock
 */
const readProductForm = (body = {}) => {
  const product = {
    title: text(body.title),
    description: text(body.description),
    category: text(body.category).toLowerCase(),
    price: Number(body.price),
    compareAtPrice: text(body.compareAtPrice)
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

// One of this seller's own (not deleted) products, or 404
const findMyProduct = async (req) => {
  assertValidId(req.params.productId, "product id");
  const product = await Product.findOne({
    _id: req.params.productId,
    seller: req.user._id,
    isActive: true,
  });
  if (!product) throw new ApiError(404, "Product not found");
  return product;
};

/** GET /api/v1/seller/products  - my products, newest first */
const getMyProducts = asyncHandler(async (req, res) => {
  const products = await Product.find({
    seller: req.user._id,
    isActive: true,
  }).sort({ createdAt: -1 });

  return res
    .status(200)
    .json(new ApiResponse(200, products, "Your products fetched"));
});

/** POST /api/v1/seller/products  (multipart form, "image" file required) */
const createProduct = asyncHandler(async (req, res) => {
  const fields = readProductForm(req.body);
  if (!req.file) throw new ApiError(400, "Please add a product image");

  const image = await uploadOnCloudinary(req.file);
  const product = await Product.create({
    ...fields,
    image,
    slug: makeSlug(fields.title),
    seller: req.user._id,
  });

  return res.status(201).json(new ApiResponse(201, product, "Product added"));
});

/** PATCH /api/v1/seller/products/:productId  (same fields, image optional) */
const updateProduct = asyncHandler(async (req, res) => {
  const product = await findMyProduct(req);
  const fields = readProductForm(req.body);

  Object.assign(product, fields);
  if (req.file) product.image = await uploadOnCloudinary(req.file);
  await product.save();

  return res.status(200).json(new ApiResponse(200, product, "Product updated"));
});

/**
 * DELETE /api/v1/seller/products/:productId
 * Hides the product from the shop (kept in the database so past orders
 * and carts that point to it don't break).
 */
const deleteProduct = asyncHandler(async (req, res) => {
  const product = await findMyProduct(req);
  product.isActive = false;
  await product.save();

  return res.status(200).json(new ApiResponse(200, null, "Product deleted"));
});

export { getMyProducts, createProduct, updateProduct, deleteProduct };
