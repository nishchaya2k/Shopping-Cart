import {
  assertAuthConfigured,
  createAccount,
  refreshSession,
  signIn,
  signOut,
} from "../services/auth.service.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import {
  readLoginForm,
  readRegisterForm,
} from "../validators/user.validator.js";

// Frontend and backend are on different domains in production, so cookies
// must be SameSite=None + Secure there. Locally (http://localhost) they
// can't be Secure, and Lax is enough because both run on localhost.
const isProduction = process.env.NODE_ENV === "production";
const cookieOptions = {
  httpOnly: true,
  secure: isProduction,
  sameSite: isProduction ? "none" : "lax",
};

// Both tokens go out as httpOnly cookies. Only the access token is also in
// the body, because some browsers block the cookies.
const sendSession = (res, statusCode, { user, tokens }, message) =>
  res
    .status(statusCode)
    .cookie("accessToken", tokens.accessToken, cookieOptions)
    .cookie("refreshToken", tokens.refreshToken, cookieOptions)
    .json(
      new ApiResponse(
        statusCode,
        { user, accessToken: tokens.accessToken },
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
  const session = await createAccount(readRegisterForm(req.body));
  return sendSession(res, 201, session, "Account created");
});

/**
 * POST /api/v1/users/login
 * Body: { email, password }
 */
const loginUser = asyncHandler(async (req, res) => {
  assertAuthConfigured();
  const session = await signIn(readLoginForm(req.body));
  return sendSession(res, 200, session, "Logged in successfully");
});

/**
 * POST /api/v1/users/logout  (needs login)
 */
const logoutUser = asyncHandler(async (req, res) => {
  await signOut(req.user._id);

  return res
    .status(200)
    .clearCookie("accessToken", cookieOptions)
    .clearCookie("refreshToken", cookieOptions)
    .json(new ApiResponse(200, {}, "Logged out successfully"));
});

/**
 * POST /api/v1/users/refresh-token
 * Uses the refreshToken cookie to issue new tokens.
 */
const refreshAccessToken = asyncHandler(async (req, res) => {
  assertAuthConfigured();
  const session = await refreshSession(req.cookies?.refreshToken);
  return sendSession(res, 200, session, "Access token refreshed");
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
