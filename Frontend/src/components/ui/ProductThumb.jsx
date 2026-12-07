import React from "react";
import { cn } from "../../utils/cn";

const SIZES = {
  sm: "h-12 w-12 rounded-lg",
  md: "h-14 w-14 rounded-lg",
  lg: "h-24 w-24 rounded-xl sm:h-28 sm:w-28",
};

/** Small product image on a soft grey square. */
const ProductThumb = ({ src, alt = "", size = "md", className }) => (
  <span
    className={cn(
      "inline-flex shrink-0 items-center justify-center overflow-hidden bg-gradient-to-b from-ink-50 to-ink-100",
      SIZES[size],
      className,
    )}
  >
    <img
      src={src}
      alt={alt}
      loading="lazy"
      className="h-[72%] w-[72%] object-contain mix-blend-multiply"
    />
  </span>
);

export default ProductThumb;
