import React from "react";
import ProductThumbnail from "../Product/ProductThumbnail";

const MAX_THUMBNAILS = 4;

/** Pictures of the first few items in an order, then "+3" for the rest. */
const OrderThumbnails = ({ items }) => (
  <div className="mt-3 flex gap-2">
    {items.slice(0, MAX_THUMBNAILS).map((item) => (
      <ProductThumbnail
        key={item.product}
        src={item.image}
        alt={item.title}
        size="sm"
      />
    ))}
    {items.length > MAX_THUMBNAILS && (
      <span className="inline-flex h-12 w-12 items-center justify-center rounded-lg bg-ink-50 text-xs text-ink-500">
        +{items.length - MAX_THUMBNAILS}
      </span>
    )}
  </div>
);

export default OrderThumbnails;
