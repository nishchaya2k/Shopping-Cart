import { Router } from "express";
import {
  getAllProducts,
  getProductById,
  getRelatedProducts,
} from "../controllers/product.controller.js";

const router = Router();

router.route("/").get(getAllProducts);
router.route("/:productId").get(getProductById);
router.route("/:productId/related").get(getRelatedProducts);

export default router;
