import { Router } from "express";
import { chat } from "../controllers/assistant.controller.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";

const router = Router();

// The assistant acts as the signed-in buyer, so it needs a login
router.use(verifyJWT);

router.route("/chat").post(chat);

export default router;
