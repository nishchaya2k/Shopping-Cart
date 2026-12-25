import React from "react";
import Badge from "../ui/Badge";
import {
  getDiscountPercent,
  isBestseller,
  isNewArrival,
} from "../../utils/productHelpers";

/** "−20%", "New" and "Bestseller" badges, whichever apply. */
const ProductBadges = ({ product }) => {
  const discount = getDiscountPercent(product);
  return (
    <>
      {discount > 0 && (
        <Badge tone="danger" size="sm" className="shadow-xs">
          −{discount}%
        </Badge>
      )}
      {isNewArrival(product) && (
        <Badge tone="dark" size="sm" className="shadow-xs">
          New
        </Badge>
      )}
      {isBestseller(product) && (
        <Badge tone="accent" size="sm" className="shadow-xs">
          Bestseller
        </Badge>
      )}
    </>
  );
};

export default ProductBadges;
