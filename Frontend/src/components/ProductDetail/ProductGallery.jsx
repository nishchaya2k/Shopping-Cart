import React from "react";
import Badge from "../ui/Badge";
import { getDiscountPercent } from "../../utils/productHelpers";

/** The large product picture with its discount badge. */
const ProductGallery = ({ product }) => {
  const discount = getDiscountPercent(product);
  return (
    <div className="relative flex aspect-square items-center justify-center overflow-hidden rounded-xl bg-gradient-to-b from-ink-50 to-ink-100">
      {discount > 0 && (
        <Badge tone="danger" size="md" className="absolute left-4 top-4">
          −{discount}%
        </Badge>
      )}
      <img
        src={product.image}
        alt={product.title}
        className="max-h-[78%] max-w-[78%] object-contain mix-blend-multiply"
      />
    </div>
  );
};

export default ProductGallery;
