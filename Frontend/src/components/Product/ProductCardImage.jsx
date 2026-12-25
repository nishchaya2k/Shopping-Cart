import React, { useState } from "react";
import { joinClassNames } from "../../utils/joinClassNames";

/** The card's picture, with a shimmer until it has loaded. */
const ProductCardImage = ({ src, alt }) => {
  const [loaded, setLoaded] = useState(false);
  return (
    <>
      {!loaded && <div aria-hidden className="skeleton absolute inset-0" />}
      <img
        src={src}
        alt={alt}
        loading="lazy"
        onLoad={() => setLoaded(true)}
        className={joinClassNames(
          "absolute inset-0 m-auto h-[76%] w-[76%] object-contain mix-blend-multiply",
          "transition-transform duration-300 ease-out will-change-transform",
          "group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100",
          loaded ? "opacity-100" : "opacity-0",
        )}
      />
    </>
  );
};

export default ProductCardImage;
