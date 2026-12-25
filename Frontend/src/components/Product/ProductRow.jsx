import React from "react";
import { Link } from "react-router-dom";
import ProductThumbnail from "./ProductThumbnail";
import { formatCategoryLabel, truncate } from "../../utils/formatters";

/**
 * One product row, shared by the Cart and Wishlist pages:
 * image | category, title, description, `children` | `actions` (right side)
 */
const ProductRow = ({ product, children, actions }) => (
  <div className="flex items-start gap-4 sm:gap-5">
    <Link to={`/products/${product.id}`}>
      <ProductThumbnail src={product.image} alt={product.title} size="lg" />
    </Link>

    <div className="flex min-w-0 flex-1 flex-col gap-1.5">
      <span className="text-2xs font-medium uppercase tracking-wider text-ink-500">
        {formatCategoryLabel(product.category)}
      </span>
      <Link
        to={`/products/${product.id}`}
        className="line-clamp-2 text-sm font-semibold tracking-tight text-ink-900 hover:underline sm:text-base"
      >
        {product.title}
      </Link>
      <p className="hidden text-xs text-ink-500 sm:block">
        {truncate(product.description, 100)}
      </p>
      {children}
    </div>

    <div className="flex flex-col items-end gap-3">{actions}</div>
  </div>
);

export default ProductRow;
