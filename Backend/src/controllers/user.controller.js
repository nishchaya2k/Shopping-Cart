import jwt from "jsonwebtoken";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { User } from "../models/user.model.js";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD_LENGTH = 8;

// Frontend and backend are on different domains in production, so cookies
// must be SameSite=None + Secure there. Locally (http://localhost) they
// can't be Secure, and Lax is enough because both run on localhost.
const isProduction = process.env.NODE_ENV === "production";
const cookieOptions = {
  httpOnly: true,
  secure: isProduction,
  sameSite: isProduction ? "none" : "lax",
};

const assertAuthConfigured = () => {
  if (!process.env.ACCESS_TOKEN_SECRET || !process.env.REFRESH_TOKEN_SECRET) {
    throw new ApiError(500, "Auth is not configured on the server");
  }
};

const generateAccessAndRefreshToken = async (user) => {
  const accessToken = user.generateAccessToken();
  const refreshToken = user.generateRefreshToken();

  user.refreshToken = refreshToken;
  await user.save({ validateBeforeSave: false });

  return { accessToken, refreshToken };
};

const sendAuthResponse = (res, statusCode, user, tokens, message) =>
  res
    .status(statusCode)
    .cookie("accessToken", tokens.accessToken, cookieOptions)
    .cookie("refreshToken", tokens.refreshToken, cookieOptions)
    .json(
      new ApiResponse(
        statusCode,
        {
          user,
          accessToken: tokens.accessToken,
          refreshToken: tokens.refreshToken,
        },
        message
      )
    );

/**
 * POST /api/v1/users/register
 * Body: { fullName, email, password }
 * Creates the account and logs the user in.
 */
const registerUser = asyncHandler(async (req, res) => {
  assertAuthConfigured();

  const fullName = String(req.body?.fullName ?? "").trim();
  const email = String(req.body?.email ?? "")
    .trim()
    .toLowerCase();
  const password = String(req.body?.password ?? "");

  if (!fullName || !email || !password) {
    throw new ApiError(400, "Full name, email and password are required");
  }
  if (!EMAIL_REGEX.test(email)) {
    throw new ApiError(400, "Please enter a valid email address");
  }
  if (password.length < MIN_PASSWORD_LENGTH) {
    throw new ApiError(
      400,
      `Password must be at least ${MIN_PASSWORD_LENGTH} characters`
    );
  }
  // bcrypt only uses the first 72 bytes of a password
  if (Buffer.byteLength(password) > 72) {
    throw new ApiError(400, "Password is too long");
  }

  const existedUser = await User.findOne({ email });
  if (existedUser) {
    throw new ApiError(409, "An account with this email already exists");
  }

  const user = await User.create({ fullName, email, password });
  const tokens = await generateAccessAndRefreshToken(user);

  return sendAuthResponse(res, 201, user, tokens, "Account created");
});

/**
 * POST /api/v1/users/login
 * Body: { email, password }
 */
const loginUser = asyncHandler(async (req, res) => {
  assertAuthConfigured();

  const email = String(req.body?.email ?? "")
    .trim()
    .toLowerCase();
  const password = String(req.body?.password ?? "");

  if (!email || !password) {
    throw new ApiError(400, "Email and password are required");
  }

  const user = await User.findOne({ email }).select("+password");

  // Same message for "no such email" and "wrong password", so the API
  // doesn't reveal which emails have accounts.
  if (!user || !(await user.isPasswordCorrect(password))) {
    throw new ApiError(401, "Invalid email or password");
  }

  const tokens = await generateAccessAndRefreshToken(user);

  return sendAuthResponse(res, 200, user, tokens, "Logged in successfully");
});

/**
 * POST /api/v1/users/logout  (needs login)
 */
const logoutUser = asyncHandler(async (req, res) => {
  await User.findByIdAndUpdate(req.user._id, {
    $unset: { refreshToken: 1 },
  });

  return res
    .status(200)
    .clearCookie("accessToken", cookieOptions)
    .clearCookie("refreshToken", cookieOptions)
    .json(new ApiResponse(200, {}, "Logged out successfully"));
});

/**
 * POST /api/v1/users/refresh-token
 * Uses the refreshToken cookie (or body.refreshToken) to issue new tokens.
 * Each refresh token works once: using it replaces it with a new one.
 */
const refreshAccessToken = asyncHandler(async (req, res) => {
  assertAuthConfigured();

  const incomingRefreshToken =
    req.cookies?.refreshToken || req.body?.refreshToken;

  if (!incomingRefreshToken) {
    throw new ApiError(401, "Unauthorized request");
  }

  let decodedToken;
  try {
    decodedToken = jwt.verify(
      incomingRefreshToken,
      process.env.REFRESH_TOKEN_SECRET
    );
  } catch {
    throw new ApiError(401, "Invalid or expired refresh token");
  }

  const user = await User.findById(decodedToken?._id).select("+refreshToken");

  if (!user || incomingRefreshToken !== user.refreshToken) {
    throw new ApiError(401, "Refresh token is expired or already used");
  }

  const tokens = await generateAccessAndRefreshToken(user);

  return sendAuthResponse(res, 200, user, tokens, "Access token refreshed");
});

/**
 * GET /api/v1/users/me  (needs login)
 */
const getCurrentUser = asyncHandler(async (req, res) => {
  return res
    .status(200)
    .json(new ApiResponse(200, req.user, "Current user fetched"));
});

export {
  registerUser,
  loginUser,
  logoutUser,
  refreshAccessToken,
  getCurrentUser,
};
