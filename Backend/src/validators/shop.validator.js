import { ApiError } from "../utils/ApiError.js";
import { toText } from "../utils/parse.js";

const PHONE_REGEX = /^\+?[0-9\s-]{7,15}$/;

/** The "Become a seller" form as a user.shop object, or a 400. */
export const readShopForm = (body) => {
  const shop = {
    shopName: toText(body?.shopName),
    phone: toText(body?.phone),
    address: {
      line1: toText(body?.line1),
      city: toText(body?.city),
      postalCode: toText(body?.postalCode),
      country: toText(body?.country),
    },
  };

  const values = [shop.shopName, shop.phone, ...Object.values(shop.address)];
  if (values.some((value) => !value)) {
    throw new ApiError(400, "Please fill in all the shop details");
  }
  if (!PHONE_REGEX.test(shop.phone)) {
    throw new ApiError(400, "Please enter a valid phone number");
  }
  return shop;
};
