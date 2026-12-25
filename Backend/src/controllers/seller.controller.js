import { getSellerOrderStats } from "../services/sellerOrder.service.js";
import { countSellerProducts } from "../services/sellerProduct.service.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { readShopForm } from "../validators/shop.validator.js";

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

  user.shop = readShopForm(req.body);
  if (user.role === "user") user.role = "seller"; // an admin keeps admin
  await user.save();

  return res
    .status(200)
    .json(new ApiResponse(200, user, "Your seller account is ready"));
});

/**
 * GET /api/v1/seller/dashboard  (sellers only)
 * Shop details, product count, and order stats: orders with the seller's
 * products, how many still have items to ship, and sales from their items.
 */
const getSellerDashboard = asyncHandler(async (req, res) => {
  const [products, orderStats] = await Promise.all([
    countSellerProducts(req.user._id),
    getSellerOrderStats(req.user._id),
  ]);

  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        { shop: req.user.shop, products, ...orderStats },
        "Seller dashboard fetched"
      )
    );
});

export { registerSeller, getSellerDashboard };
