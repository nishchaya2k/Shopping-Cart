import { Router } from "express";
import {
  getAllProducts,
  getProductById,
  getRelatedProducts,
} from "../controllers/product.controller.js";
import { getSuggestions } from "../controllers/suggestion.controller.js";

const router = Router();

router.route("/").get(getAllProducts);
// Must come before "/:productId", or "suggestions" would be read as an id
router.route("/suggestions").get(getSuggestions);
router.route("/:productId").get(getProductById);
router.route("/:productId/related").get(getRelatedProducts);

export default router;
