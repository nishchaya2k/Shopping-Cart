import {
  createSellerProduct,
  getSellerProduct,
  hideSellerProduct,
  listSellerProducts,
  updateSellerProduct,
} from "../services/sellerProduct.service.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { readProductForm } from "../validators/product.validator.js";

/** GET /api/v1/seller/products  - my products, newest first */
const getMyProducts = asyncHandler(async (req, res) => {
  const products = await listSellerProducts(req.user._id);

  return res
    .status(200)
    .json(new ApiResponse(200, products, "Your products fetched"));
});

/** POST /api/v1/seller/products  (multipart form, "image" file required) */
const createProduct = asyncHandler(async (req, res) => {
  const fields = readProductForm(req.body);
  if (!req.file) throw new ApiError(400, "Please add a product image");

  const product = await createSellerProduct(req.user._id, fields, req.file);
  return res.status(201).json(new ApiResponse(201, product, "Product added"));
});

/** PATCH /api/v1/seller/products/:productId  (same fields, image optional) */
const updateProduct = asyncHandler(async (req, res) => {
  const product = await getSellerProduct(req.user._id, req.params.productId);
  const fields = readProductForm(req.body);

  await updateSellerProduct(product, fields, req.file);
  return res.status(200).json(new ApiResponse(200, product, "Product updated"));
});

/**
 * DELETE /api/v1/seller/products/:productId
 * Hides the product from the shop (it stays in past orders).
 */
const deleteProduct = asyncHandler(async (req, res) => {
  const product = await getSellerProduct(req.user._id, req.params.productId);

  await hideSellerProduct(product);
  return res.status(200).json(new ApiResponse(200, null, "Product deleted"));
});

export { getMyProducts, createProduct, updateProduct, deleteProduct };
