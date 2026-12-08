import jwt from "jsonwebtoken";
import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { User } from "../models/user.model.js";

/**
 * Requires a valid access token, from the accessToken cookie or an
 * "Authorization: Bearer <token>" header. Sets req.user.
 */
export const verifyJWT = asyncHandler(async (req, res, next) => {
  const token =
    req.cookies?.accessToken ||
    req.header("Authorization")?.replace(/^Bearer\s+/i, "");

  if (!token) {
    throw new ApiError(401, "Unauthorized request");
  }

  let decodedToken;
  try {
    decodedToken = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);
  } catch (error) {
    throw new ApiError(
      401,
      error.name === "TokenExpiredError"
        ? "Access token expired"
        : "Invalid access token"
    );
  }

  const user = await User.findById(decodedToken?._id);

  if (!user) {
    throw new ApiError(401, "Invalid access token");
  }

  req.user = user;
  next();
});

/**
 * Use after verifyJWT. Only lets users with one of these roles through,
 * e.g. router.get("/dashboard", verifyJWT, requireRole("seller"), ...)
 */
export const requireRole =
  (...roles) =>
  (req, res, next) => {
    if (!roles.includes(req.user?.role)) {
      throw new ApiError(403, "You don't have access to this page");
    }
    next();
  };
