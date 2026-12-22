import React from "react";
import { FiSliders } from "react-icons/fi";
import SortSelect from "../Filter/SortSelect";
import Button from "../ui/Button";

const Count = ({ children }) => (
  <span className="font-semibold text-ink-900">{children}</span>
);

/** Row above the products: "Showing 5 of 20", Filters button, sorting. */
const ProductToolbar = ({
  loading,
  visibleCount,
  totalCount,
  activeFilterCount,
  onOpenFilters,
  sort,
  onSortChange,
}) => (
  <div className="mb-4 flex flex-col gap-3 sm:mb-5 sm:flex-row sm:items-center sm:justify-between">
    <p className="text-sm text-ink-600" role="status" aria-live="polite">
      {loading ? (
        <span className="skeleton inline-block h-4 w-40 rounded" />
      ) : (
        <>
          Showing <Count>{visibleCount}</Count> of <Count>{totalCount}</Count>{" "}
          products
        </>
      )}
    </p>
    <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:items-center sm:justify-end sm:gap-2.5">
      <Button
        variant="secondary"
        size="md"
        leftIcon={<FiSliders className="h-4 w-4" />}
        onClick={onOpenFilters}
        className="lg:hidden"
      >
        Filters
        {activeFilterCount > 0 && (
          <span className="ml-1 inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-ink-900 px-1.5 text-[10px] font-semibold text-white">
            {activeFilterCount}
          </span>
        )}
      </Button>
      <SortSelect value={sort} onChange={onSortChange} />
    </div>
  </div>
);

export default ProductToolbar;
