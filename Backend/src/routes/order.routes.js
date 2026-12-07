import { Router } from "express";
import {
  getMyOrders,
  getOrderById,
  placeOrder,
} from "../controllers/order.controller.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";

const router = Router();

// Every order route needs a signed-in user
router.use(verifyJWT);

router.route("/").post(placeOrder).get(getMyOrders);
router.route("/:orderId").get(getOrderById);

export default router;
