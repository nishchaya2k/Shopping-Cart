import React from "react";
import ProductPrice from "../Product/ProductPrice";
import RatingStars from "../Product/RatingStars";
import StockLabel from "../Product/StockLabel";
import PurchaseActions from "./PurchaseActions";
import ShareButtons from "./ShareButtons";
import { formatCategoryLabel } from "../../utils/formatters";

const InfoRow = ({ label, children }) => (
  <div className="flex items-center gap-2 text-sm">
    <span className="text-2xs font-medium uppercase tracking-wider text-ink-500">
      {label}
    </span>
    <span className="text-ink-700">{children}</span>
  </div>
);

/** Right side of the product page: name, price, description, buy buttons. */
const ProductInfo = ({ product }) => (
  <div className="flex flex-col">
    <span className="text-2xs font-medium uppercase tracking-[0.18em] text-brand-700">
      {formatCategoryLabel(product.category)}
    </span>
    <h1 className="mt-2 text-2xl font-bold tracking-tight text-ink-900 sm:text-3xl">
      {product.title}
    </h1>
    <div className="mt-3 flex items-center gap-3">
      <RatingStars
        stars={product.rating?.rate}
        reviews={product.rating?.count}
        size="md"
      />
      <StockLabel product={product} />
    </div>

    <ProductPrice product={product} size="lg" className="mt-5" />

    <p className="mt-5 text-sm leading-relaxed text-ink-600 sm:text-base">
      {product.description}
    </p>

    <PurchaseActions product={product} />

    <div className="mt-8 grid grid-cols-1 gap-3 border-t border-ink-200 pt-6 sm:grid-cols-2">
      <InfoRow label="Category">
        <span className="capitalize">
          {formatCategoryLabel(product.category)}
        </span>
      </InfoRow>
      <InfoRow label="Share">
        <ShareButtons product={product} />
      </InfoRow>
    </div>
  </div>
);

export default ProductInfo;
