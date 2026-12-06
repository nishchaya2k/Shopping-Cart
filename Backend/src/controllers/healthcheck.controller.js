import mongoose from "mongoose";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const healthcheck = asyncHandler(async (req, res) => {
  const dbState =
    mongoose.connection.readyState === 1 ? "connected" : "disconnected";

  return res
    .status(200)
    .json(
      new ApiResponse(200, { status: "ok", db: dbState }, "Server is healthy")
    );
});

export { healthcheck };
