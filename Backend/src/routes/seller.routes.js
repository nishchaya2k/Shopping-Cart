import { Router } from "express";
import {
  getSellerDashboard,
  registerSeller,
} from "../controllers/seller.controller.js";
import { requireRole, verifyJWT } from "../middlewares/auth.middleware.js";

const router = Router();

// Any signed-in user can become a seller
router.route("/register").post(verifyJWT, registerSeller);

// Sellers only
router
  .route("/dashboard")
  .get(verifyJWT, requireRole("seller", "admin"), getSellerDashboard);

export default router;
