import React from "react";
import { Link } from "react-router-dom";
import { FiStar } from "react-icons/fi";

import ProductThumbnail from "../Product/ProductThumbnail";
import Badge from "../ui/Badge";
import { formatCurrency } from "../../utils/formatters";
import { getStockState } from "../../utils/productHelpers";

/** A product in the chat: picture, name, price, rating. Opens the product. */
const AssistantProductCard = ({ product, onOpen }) => {
  const stock = getStockState(product);
  return (
    <Link
      to={`/products/${product.id}`}
      onClick={onOpen}
      className="flex items-center gap-3 rounded-xl border border-ink-200 bg-white p-2.5 transition-colors hover:border-ink-300 hover:bg-ink-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/45"
    >
      <ProductThumbnail src={product.image} alt="" size="sm" />
      <div className="min-w-0 flex-1">
        <p className="line-clamp-2 text-[13px] font-medium leading-snug text-ink-900">
          {product.title}
        </p>
        <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-ink-500">
          <span className="font-semibold text-ink-900">
            {formatCurrency(product.price)}
          </span>
          {product.compareAtPrice > product.price && (
            <span className="line-through">
              {formatCurrency(product.compareAtPrice)}
            </span>
          )}
          {product.rating?.rate > 0 && (
            <span className="inline-flex items-center gap-0.5">
              <FiStar className="h-3 w-3 fill-accent-400 text-accent-400" />
              {product.rating.rate.toFixed(1)}
            </span>
          )}
          {stock.tone !== "success" && stock.label && (
            <Badge tone={stock.tone} size="xs">
              {stock.label}
            </Badge>
          )}
        </div>
      </div>
    </Link>
  );
};

export default AssistantProductCard;
