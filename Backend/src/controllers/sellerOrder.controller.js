import { ORDER_STATUS_FLOW } from "../constants.js";
import {
  advanceSellerOrder,
  getSellerOrder,
  listSellerOrders,
} from "../services/sellerOrder.service.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { assertValidId } from "../utils/validateId.js";

const assertStatusIn = (allowed, status) => {
  if (!allowed.includes(status)) {
    throw new ApiError(400, `Status must be one of: ${allowed.join(", ")}`);
  }
};

/**
 * GET /api/v1/seller/orders  (sellers only)
 * Query: status = placed | shipped | delivered (orders with items in that status)
 * Orders that contain the seller's products, newest first.
 */
const getSellerOrders = asyncHandler(async (req, res) => {
  const { status } = req.query;
  if (status) assertStatusIn(ORDER_STATUS_FLOW, status);
  const orders = await listSellerOrders(req.user._id, status);

  return res
    .status(200)
    .json(new ApiResponse(200, orders, "Your orders fetched"));
});

/** GET /api/v1/seller/orders/:orderId  (sellers only) */
const getSellerOrderById = asyncHandler(async (req, res) => {
  const order = await getSellerOrder(req.user._id, req.params.orderId);

  return res.status(200).json(new ApiResponse(200, order, "Order fetched"));
});

/**
 * PATCH /api/v1/seller/orders/:orderId  (sellers only)
 * Body: { status: "shipped" | "delivered", productId? }
 * Moves the seller's items (or just one, with productId) one step along.
 */
const updateSellerOrderStatus = asyncHandler(async (req, res) => {
  const { status, productId } = req.body ?? {};
  // Items start as "placed", so that's not a status to move to
  assertStatusIn(ORDER_STATUS_FLOW.slice(1), status);
  if (productId !== undefined) assertValidId(productId, "product id");

  const order = await advanceSellerOrder(req.user._id, req.params.orderId, {
    status,
    productId,
  });

  return res
    .status(200)
    .json(new ApiResponse(200, order, `Marked as ${status}`));
});

export { getSellerOrders, getSellerOrderById, updateSellerOrderStatus };
