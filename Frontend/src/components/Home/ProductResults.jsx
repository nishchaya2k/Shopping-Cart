import React from "react";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";

import ProductGrid from "../Product/ProductGrid";
import Button from "../ui/Button";
import EmptyState from "../ui/EmptyState";

/** Previous / Next pager. Renders nothing when there is only one page. */
const Pagination = ({ page, totalPages, onChange, className }) => {
  if (!totalPages || totalPages <= 1) return null;

  return (
    <nav
      aria-label="Pagination"
      className={`flex items-center justify-center gap-3 ${className ?? ""}`}
    >
      <Button
        variant="secondary"
        size="sm"
        leftIcon={<FiChevronLeft className="h-4 w-4" />}
        disabled={page <= 1}
        onClick={() => onChange(page - 1)}
      >
        Previous
      </Button>
      <span className="text-sm tabular-nums text-ink-600">
        Page <span className="font-semibold text-ink-900">{page}</span> of{" "}
        {totalPages}
      </span>
      <Button
        variant="secondary"
        size="sm"
        rightIcon={<FiChevronRight className="h-4 w-4" />}
        disabled={page >= totalPages}
        onClick={() => onChange(page + 1)}
      >
        Next
      </Button>
    </nav>
  );
};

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
