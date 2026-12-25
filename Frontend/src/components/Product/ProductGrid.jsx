import React from "react";
import ProductCard from "./ProductCard";
import ProductCardSkeleton from "./ProductCardSkeleton";
import { joinClassNames } from "../../utils/joinClassNames";

const GRID_CLASS =
  "grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-4 md:gap-5 lg:grid-cols-3 xl:grid-cols-4";

/**
 * Product cards in 1 to 4 columns, depending on the screen width.
 * Shows `skeletonCount` placeholder cards while loading.
 */
const ProductGrid = ({
  products = [],
  loading = false,
  skeletonCount = 8,
  className,
}) => (
  <div className={joinClassNames(GRID_CLASS, !loading && className)}>
    {loading
      ? Array.from({ length: skeletonCount }, (_, index) => (
          <ProductCardSkeleton key={index} />
        ))
      : products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
  </div>
);

export default ProductGrid;
