import { Router } from "express";
import {
  getSellerDashboard,
  registerSeller,
} from "../controllers/seller.controller.js";
import {
  createProduct,
  deleteProduct,
  getMyProducts,
  updateProduct,
} from "../controllers/sellerProduct.controller.js";
import {
  getSellerOrderById,
  getSellerOrders,
  updateSellerOrderStatus,
} from "../controllers/sellerOrder.controller.js";
import { requireRole, verifyJWT } from "../middlewares/auth.middleware.js";
import { uploadImage } from "../middlewares/multer.middleware.js";

const router = Router();

// Any signed-in user can become a seller
router.route("/register").post(verifyJWT, registerSeller);

// Everything below is for sellers only
const sellerOnly = [verifyJWT, requireRole("seller", "admin")];

router.route("/dashboard").get(sellerOnly, getSellerDashboard);

router
  .route("/products")
  .get(sellerOnly, getMyProducts)
  .post(sellerOnly, uploadImage, createProduct);

router
  .route("/products/:productId")
  .patch(sellerOnly, uploadImage, updateProduct)
  .delete(sellerOnly, deleteProduct);

router.route("/orders").get(sellerOnly, getSellerOrders);
router
  .route("/orders/:orderId")
  .get(sellerOnly, getSellerOrderById)
  .patch(sellerOnly, updateSellerOrderStatus);

export default router;
