import React, { useState } from "react";
import { FiChevronDown } from "react-icons/fi";

import PriceRangeFilter from "./PriceRangeFilter";
import Button from "../ui/Button";
import Checkbox from "../ui/Checkbox";
import { isDefaultPriceRange } from "../../config/priceRange";
import { joinClassNames } from "../../utils/joinClassNames";

/**
 * Collapsible section used inside the FilterSidebar.
 * Accessible: real <button> as the trigger with aria-expanded/aria-controls.
 */
const FilterSection = ({
  id,
  title,
  defaultOpen = true,
  action,
  children,
  className,
}) => {
  const [open, setOpen] = useState(defaultOpen);
  const contentId = `${id}-content`;
  return (
    <section
      className={joinClassNames(
        "border-b border-ink-100 py-3.5 last:border-b-0",
        className,
      )}
    >
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setOpen((isOpen) => !isOpen)}
          aria-expanded={open}
          aria-controls={contentId}
          className="group flex flex-1 items-center justify-between gap-3 rounded-md py-1.5 text-left text-sm font-semibold tracking-tight text-ink-900 transition-colors duration-150 hover:text-ink-700"
        >
          {title}
          <FiChevronDown
            aria-hidden
            className={joinClassNames(
              "h-4 w-4 text-ink-400 transition-transform duration-200 ease-smooth",
              open ? "rotate-180" : "rotate-0",
            )}
          />
        </button>
        {open && action && <div className="flex items-center">{action}</div>}
      </div>
      <div
        id={contentId}
        className={joinClassNames(
          "grid transition-[grid-template-rows] duration-200 ease-smooth",
          open ? "grid-rows-[1fr] mt-2.5" : "grid-rows-[0fr] mt-0",
        )}
      >
        <div className="overflow-hidden">{children}</div>
      </div>
    </section>
  );
};

/**
 * Multi-select category filter.
 *
 * Props:
 * - categories: [{ id, label, value, count }]
 * - selected: string[]   currently selected category `value`s
 * - onToggle: (value: string) => void
 */
const CategoryFilter = ({ categories, selected = [], onToggle }) => (
  <div role="group" aria-label="Categories" className="flex flex-col gap-0.5">
    {categories.map((category) => (
      <Checkbox
        key={category.id}
        id={`cat-${category.id}`}
        label={category.label}
        checked={selected.includes(category.value)}
        onChange={() => onToggle(category.value)}
        count={category.count}
      />
    ))}
  </div>
);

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
