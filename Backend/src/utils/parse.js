import mongoose from "mongoose";
import { ApiError } from "./ApiError.js";

/* Small helpers that turn request values (often strings) into clean ones. */

const isBlank = (value) => value === undefined || value === "";

/** Any value as trimmed text; missing values become "". */
export const toText = (value) => String(value ?? "").trim();

/** "a, b,,c" -> ["a", "b", "c"] */
export const toList = (value) =>
  String(value ?? "")
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);

/** A number of 0 or more, undefined when missing, or a 400. */
export const toNumber = (value, name) => {
  if (isBlank(value)) return undefined;
  const num = Number(value);
  if (Number.isNaN(num) || num < 0) {
    throw new ApiError(400, `${name} must be a positive number`);
  }
  return num;
};

/** A whole number of 1 or more, `fallback` when missing, or a 400. */
export const toPositiveInt = (value, fallback, name) => {
  if (isBlank(value)) return fallback;
  const num = Number(value);
  if (!Number.isInteger(num) || num < 1) {
    throw new ApiError(400, `${name} must be a whole number of 1 or more`);
  }
  return num;
};

/** Comma separated product ids as a list, or a 400 if one isn't valid. */
export const toProductIds = (value) => {
  const ids = toList(value);
  if (!ids.every((id) => mongoose.isValidObjectId(id))) {
    throw new ApiError(400, "ids must be valid product ids");
  }
  return ids;
};
