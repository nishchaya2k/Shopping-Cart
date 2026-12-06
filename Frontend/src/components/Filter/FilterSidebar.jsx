import React from "react";
import FilterCategory from "./FilterCategory";
import PriceRangeFilter from "./SliderOption";
import FilterSection from "./FilterSection";
import Button from "../ui/Button";
import { PRICE_RANGE } from "../../config/priceRange";
import { cn } from "../../utils/cn";

const isPriceDefault = (range) =>
  range[0] === PRICE_RANGE.min && range[1] === PRICE_RANGE.max;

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
    <aside aria-label="Filters" className={cn(wrapperClass, className)}>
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
        <FilterCategory
          categories={categories}
          selected={filters.categories}
          onToggle={actions.toggleCategory}
          getCount={(value) =>
            categories.find((c) => c.value === value)?.count ?? 0
          }
        />
      </FilterSection>

      <FilterSection
        id="filter-price"
        title="Price"
        action={
          !isPriceDefault(filters.priceRange) && (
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
