import { Product } from "../models/product.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const PHONE_REGEX = /^\+?[0-9\s-]{7,15}$/;

const text = (value) => String(value ?? "").trim();

/**
 * POST /api/v1/seller/register  (needs login)
 * Body: { shopName, phone, line1, city, postalCode, country }
 * Turns the signed-in user into a seller. No approval step for now.
 */
const registerSeller = asyncHandler(async (req, res) => {
  const user = req.user;
  if (user.role === "seller") {
    throw new ApiError(409, "You are already a seller");
  }

  const shop = {
    shopName: text(req.body?.shopName),
    phone: text(req.body?.phone),
    address: {
      line1: text(req.body?.line1),
      city: text(req.body?.city),
      postalCode: text(req.body?.postalCode),
      country: text(req.body?.country),
    },
  };

  const values = [shop.shopName, shop.phone, ...Object.values(shop.address)];
  if (values.some((value) => !value)) {
    throw new ApiError(400, "Please fill in all the shop details");
  }
  if (!PHONE_REGEX.test(shop.phone)) {
    throw new ApiError(400, "Please enter a valid phone number");
  }

  user.shop = shop;
  if (user.role === "user") user.role = "seller"; // an admin keeps admin
  await user.save();

  return res
    .status(200)
    .json(new ApiResponse(200, user, "Your seller account is ready"));
});

/**
 * GET /api/v1/seller/dashboard  (sellers only)
 * Orders and sales come in a later phase.
 */
const getSellerDashboard = asyncHandler(async (req, res) => {
  const products = await Product.countDocuments({
    seller: req.user._id,
    isActive: true,
  });

  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        { shop: req.user.shop, products, orders: 0, sales: 0 },
        "Seller dashboard fetched"
      )
    );
});

export { registerSeller, getSellerDashboard };
