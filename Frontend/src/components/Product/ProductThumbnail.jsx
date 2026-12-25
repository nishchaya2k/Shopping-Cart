import React from "react";
import { joinClassNames } from "../../utils/joinClassNames";

const SIZES = {
  sm: "h-12 w-12 rounded-lg",
  md: "h-14 w-14 rounded-lg",
  lg: "h-24 w-24 rounded-xl sm:h-28 sm:w-28",
};

/** Small product image on a soft grey square. */
const ProductThumbnail = ({ src, alt = "", size = "md", className }) => (
  <span
    className={joinClassNames(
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

export default ProductThumbnail;
