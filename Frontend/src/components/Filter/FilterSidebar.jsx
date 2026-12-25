import React from "react";
import CategoryFilter from "./CategoryFilter";
import PriceRangeFilter from "./PriceRangeFilter";
import FilterSection from "./FilterSection";
import Button from "../ui/Button";
import { isDefaultPriceRange } from "../../config/priceRange";
import { joinClassNames } from "../../utils/joinClassNames";

/**
 * Composed filter sidebar. Layout-agnostic — the parent decides whether to
 * mount it inside a sticky desktop column or a slide-in mobile drawer.
 *
 * Props mirror the `useProducts` hook return shape.
 */
const FilterSidebar = ({
  filters,
  actions,
  categories = [],
  hasActive = false,
  className,
  variant = "card",
}) => {
  const wrapperClass =
    variant === "card"
      ? "rounded-2xl border border-ink-200/70 bg-white p-4 shadow-soft"
      : "p-0";

  return (
    <aside
      aria-label="Filters"
      className={joinClassNames(wrapperClass, className)}
    >
      <div className="flex items-center justify-between border-b border-ink-100 pb-3">
        <h2 className="text-sm font-semibold tracking-tight text-ink-900">
          Filters
        </h2>
        {hasActive && (
          <Button variant="link" size="xs" onClick={actions.resetAll}>
            Reset all
          </Button>
        )}
      </div>

      <FilterSection id="filter-categories" title="Categories">
        <CategoryFilter
          categories={categories}
          selected={filters.categories}
          onToggle={actions.toggleCategory}
        />
      </FilterSection>

      <FilterSection
        id="filter-price"
        title="Price"
        action={
          !isDefaultPriceRange(filters.priceRange) && (
            <Button variant="link" size="xs" onClick={actions.resetPriceRange}>
              Reset
            </Button>
          )
        }
      >
        <PriceRangeFilter
          priceRange={filters.priceRange}
          onChange={actions.setPriceRange}
        />
      </FilterSection>
    </aside>
  );
};

export default FilterSidebar;
