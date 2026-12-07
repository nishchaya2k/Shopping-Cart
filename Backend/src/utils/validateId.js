import mongoose from "mongoose";
import { ApiError } from "./ApiError.js";

/** Throws a 400 if `id` isn't a valid MongoDB id, e.g. "Invalid product id". */
export const assertValidId = (id, name = "id") => {
  if (!mongoose.isValidObjectId(id)) {
    throw new ApiError(400, `Invalid ${name}`);
  }
};
