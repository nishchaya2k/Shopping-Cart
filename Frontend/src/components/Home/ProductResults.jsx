import React from "react";
import ProductGrid from "../Product/ProductGrid";
import EmptyState from "../ui/EmptyState";
import Pagination from "../ui/Pagination";

/** The page of products, or a message when there are none or it failed. */
const ProductResults = ({
  products,
  loading,
  error,
  pagination,
  onPageChange,
  onResetFilters,
}) => {
  if (error) {
    return <EmptyState title="Couldn't load products" description={error} />;
  }

  const goToPage = (page) => {
    onPageChange(page);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <>
      {loading || products.length > 0 ? (
        <ProductGrid
          products={products}
          loading={loading}
          className="animate-fade-in"
        />
      ) : (
        <EmptyState
          title="No products match your filters"
          description="Try removing a category, widening the price range, or clearing your search."
          actionLabel="Reset filters"
          onAction={onResetFilters}
        />
      )}
      <Pagination
        className="mt-8"
        page={pagination.page}
        totalPages={pagination.totalPages}
        onChange={goToPage}
      />
    </>
  );
};

export default ProductResults;
