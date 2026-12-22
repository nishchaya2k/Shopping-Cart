import { ApiError } from "../utils/ApiError.js";
import { toText } from "../utils/parse.js";

const REQUIRED_FIELDS = ["fullName", "line1", "city", "postalCode", "country"];

/** A clean shipping address, or a 400 listing what's missing. */
export const readShippingAddress = (body) => {
  const input = body?.shippingAddress ?? {};
  const address = Object.fromEntries(
    [...REQUIRED_FIELDS, "phone"].map((field) => [field, toText(input[field])])
  );

  const missing = REQUIRED_FIELDS.filter((field) => !address[field]);
  if (missing.length) {
    throw new ApiError(
      400,
      `Shipping address is missing: ${missing.join(", ")}`
    );
  }
  return address;
};
