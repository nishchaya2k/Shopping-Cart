import React from "react";
import { joinClassNames } from "../../utils/joinClassNames";
import { formatCurrency } from "../../utils/formatters";
import { getOriginalPrice } from "../../utils/productHelpers";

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
  const sizeClasses = SIZES[size];

  return (
    <div
      className={joinClassNames(
        "flex items-baseline",
        sizeClasses.box,
        className,
      )}
    >
      <span
        className={joinClassNames(
          "tracking-tight text-ink-900 tabular-nums",
          sizeClasses.price,
        )}
      >
        {formatCurrency(product.price)}
      </span>
      {originalPrice && (
        <span
          className={joinClassNames(
            "text-ink-400 line-through tabular-nums",
            sizeClasses.original,
          )}
        >
          {formatCurrency(originalPrice)}
        </span>
      )}
    </div>
  );
};

export default ProductPrice;
