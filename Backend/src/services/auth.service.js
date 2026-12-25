import jwt from "jsonwebtoken";
import { User } from "../models/user.model.js";
import { ApiError } from "../utils/ApiError.js";

/** Throws if the token secrets are missing from the server's env. */
export const assertAuthConfigured = () => {
  if (!process.env.ACCESS_TOKEN_SECRET || !process.env.REFRESH_TOKEN_SECRET) {
    throw new ApiError(500, "Auth is not configured on the server");
  }
};

// New tokens for the user. Saving the refresh token replaces the old one.
const issueTokens = async (user) => {
  const accessToken = user.generateAccessToken();
  const refreshToken = user.generateRefreshToken();

  user.refreshToken = refreshToken;
  await user.save({ validateBeforeSave: false });

  return { accessToken, refreshToken };
};

/* Each of these returns { user, tokens: { accessToken, refreshToken } } */

export const createAccount = async ({ fullName, email, password }) => {
  if (await User.findOne({ email })) {
    throw new ApiError(409, "An account with this email already exists");
  }
  const user = await User.create({ fullName, email, password });
  return { user, tokens: await issueTokens(user) };
};

export const signIn = async ({ email, password }) => {
  const user = await User.findOne({ email }).select("+password");

  // Same message for "no such email" and "wrong password", so the API
  // doesn't reveal which emails have accounts.
  if (!user || !(await user.isPasswordCorrect(password))) {
    throw new ApiError(401, "Invalid email or password");
  }
  return { user, tokens: await issueTokens(user) };
};

/** Each refresh token works once: using it replaces it with a new one. */
export const refreshSession = async (refreshToken) => {
  if (!refreshToken) throw new ApiError(401, "Unauthorized request");

  let decodedToken;
  try {
    decodedToken = jwt.verify(refreshToken, process.env.REFRESH_TOKEN_SECRET);
  } catch {
    throw new ApiError(401, "Invalid or expired refresh token");
  }

  const user = await User.findById(decodedToken?._id).select("+refreshToken");
  if (!user || refreshToken !== user.refreshToken) {
    throw new ApiError(401, "Refresh token is expired or already used");
  }
  return { user, tokens: await issueTokens(user) };
};

export const signOut = (userId) =>
  User.findByIdAndUpdate(userId, { $unset: { refreshToken: 1 } });
