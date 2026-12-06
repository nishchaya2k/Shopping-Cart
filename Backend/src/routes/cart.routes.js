import { Router } from "express";
import {
  addItem,
  clearCart,
  getCart,
  mergeCart,
  removeItem,
  updateItem,
} from "../controllers/cart.controller.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";

const router = Router();

// Every cart route needs a signed-in user
router.use(verifyJWT);

router.route("/").get(getCart).delete(clearCart);
router.route("/merge").post(mergeCart);
router.route("/items").post(addItem);
router.route("/items/:productId").patch(updateItem).delete(removeItem);

export default router;
