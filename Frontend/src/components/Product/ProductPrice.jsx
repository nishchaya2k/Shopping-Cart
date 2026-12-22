import React from "react";
import { cn } from "../../utils/cn";
import { formatCurrency } from "../../utils/format";
import { getOriginalPrice } from "../../utils/productMeta";

const SIZES = {
  sm: {
    box: "flex-wrap gap-x-2 gap-y-0.5",
    price: "text-base font-semibold",
    original: "text-xs",
  },
  lg: { box: "gap-3", price: "text-3xl font-bold", original: "text-base" },
};

/** The price, with the original price struck through if it's discounted. */
const ProductPrice = ({ product, size = "sm", className }) => {
  const originalPrice = getOriginalPrice(product);
  const s = SIZES[size];

  return (
    <div className={cn("flex items-baseline", s.box, className)}>
      <span className={cn("tracking-tight text-ink-900 tabular-nums", s.price)}>
        {formatCurrency(product.price)}
      </span>
      {originalPrice && (
        <span
          className={cn("text-ink-400 line-through tabular-nums", s.original)}
        >
          {formatCurrency(originalPrice)}
        </span>
      )}
    </div>
  );
};

export default ProductPrice;
