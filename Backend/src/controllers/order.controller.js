import * as orderService from "../services/order.service.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { readShippingAddress } from "../validators/address.validator.js";

/**
 * POST /api/v1/orders
 * Body: { shippingAddress: { fullName, line1, city, postalCode, country, phone? } }
 * Checkout: turns the user's saved cart into an order.
 */
const placeOrder = asyncHandler(async (req, res) => {
  const shippingAddress = readShippingAddress(req.body);
  const order = await orderService.placeOrder(req.user._id, shippingAddress);

  return res
    .status(201)
    .json(new ApiResponse(201, order, "Order placed successfully"));
});

/** GET /api/v1/orders  - the signed-in user's orders, newest first */
const getMyOrders = asyncHandler(async (req, res) => {
  const orders = await orderService.listOrders(req.user._id);

  return res
    .status(200)
    .json(new ApiResponse(200, orders, "Orders fetched successfully"));
});

/** GET /api/v1/orders/:orderId  - one of the signed-in user's orders */
const getOrderById = asyncHandler(async (req, res) => {
  const order = await orderService.getOrder(req.user._id, req.params.orderId);

  return res
    .status(200)
    .json(new ApiResponse(200, order, "Order fetched successfully"));
});

export { placeOrder, getMyOrders, getOrderById };
