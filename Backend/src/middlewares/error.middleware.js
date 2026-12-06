import mongoose from "mongoose";
import { ApiError } from "../utils/ApiError.js";

// Any route that didn't match ends up here
const notFound = (req, res, next) => {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`));
};

// Turns every thrown error into the same JSON shape as ApiError
// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  let error = err;

  if (!(error instanceof ApiError)) {
    let statusCode = error.statusCode || 500;
    let message = error.message || "Something Went Wrong";

    if (error instanceof mongoose.Error.CastError) {
      statusCode = 400;
      message = `Invalid ${error.path}: ${error.value}`;
    } else if (error instanceof mongoose.Error.ValidationError) {
      statusCode = 400;
    }

    error = new ApiError(statusCode, message, error.errors || [], err.stack);
  }

  const response = {
    statusCode: error.statusCode,
    data: null,
    message: error.message,
    success: false,
    errors: error.errors,
    ...(process.env.NODE_ENV === "development" ? { stack: error.stack } : {}),
  };

  return res.status(error.statusCode).json(response);
};

export { notFound, errorHandler };
