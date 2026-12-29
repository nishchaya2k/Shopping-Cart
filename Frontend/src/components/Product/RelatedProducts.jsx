import React from "react";
import useFetch from "../../hooks/useFetch";
import { getRelatedProducts } from "../../services/productApi";
import ProductGrid from "./ProductGrid";

const MAX_SHOWN = 8;

/** "Related items": products from the same category. Hidden if there are none. */
const RelatedProducts = ({ productId }) => {
  const { data: products, loading } = useFetch(
    () => getRelatedProducts(productId, MAX_SHOWN),
    [productId],
  );

  if (!loading && !products?.length) {
    return null;
  }

  return (
    <section aria-labelledby="related-heading" className="mt-14">
      <header className="mb-5 flex items-end justify-between gap-4 sm:mb-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-700">
            You may also like
          </p>
          <h2
            id="related-heading"
            className="mt-1 text-2xl font-bold tracking-tight text-ink-900 sm:text-[28px]"
          >
            Related items
          </h2>
        </div>
      </header>
      <ProductGrid
        products={products ?? []}
        loading={loading}
        skeletonCount={4}
      />
    </section>
  );
};

export default RelatedProducts;
