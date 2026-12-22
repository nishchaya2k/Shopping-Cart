import crypto from "node:crypto";
import { Product } from "../models/product.model.js";
import { ApiError } from "../utils/ApiError.js";
import { uploadOnCloudinary } from "../utils/cloudinary.js";
import { slugify } from "../utils/slugify.js";
import { assertValidId } from "../utils/validateId.js";

const MAX_SLUG_LENGTH = 60;

// "Cotton Shirt" -> "cotton-shirt-3f9a1c" (the random end keeps slugs unique)
const makeSlug = (title) =>
  `${slugify(title, MAX_SLUG_LENGTH)}-${crypto.randomBytes(3).toString("hex")}`;

/** The seller's products that are for sale, newest first. */
export const listSellerProducts = (sellerId) =>
  Product.find({ seller: sellerId, isActive: true }).sort({ createdAt: -1 });

export const countSellerProducts = (sellerId) =>
  Product.countDocuments({ seller: sellerId, isActive: true });

/** One of this seller's own (not deleted) products, or a 404. */
export const getSellerProduct = async (sellerId, productId) => {
  assertValidId(productId, "product id");
  const product = await Product.findOne({
    _id: productId,
    seller: sellerId,
    isActive: true,
  });
  if (!product) throw new ApiError(404, "Product not found");
  return product;
};

export const createSellerProduct = async (sellerId, fields, imageFile) => {
  const image = await uploadOnCloudinary(imageFile);
  return Product.create({
    ...fields,
    image,
    slug: makeSlug(fields.title),
    seller: sellerId,
  });
};

/** Saves new field values; the image only changes if a file is given. */
export const updateSellerProduct = async (product, fields, imageFile) => {
  Object.assign(product, fields);
  if (imageFile) product.image = await uploadOnCloudinary(imageFile);
  return product.save();
};

/**
 * Hides the product from the shop. It's kept in the database so past orders
 * and carts that point to it don't break.
 */
export const hideSellerProduct = (product) => {
  product.isActive = false;
  return product.save();
};
