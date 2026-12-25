import React from "react";
import { joinClassNames } from "../../utils/joinClassNames";

const QUICK_CATEGORY_COUNT = 4;

const CategoryPill = ({ label, active, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    aria-pressed={active}
    className={joinClassNames(
      "inline-flex h-8 items-center rounded-full px-3.5 text-xs font-medium active:scale-[0.98] duration-150",
      active
        ? "bg-ink-900 text-white shadow-xs transition-transform"
        : "border border-ink-200/90 bg-white text-ink-700 transition-[border-color,background-color,transform] hover:border-ink-300 hover:bg-ink-50",
    )}
  >
    {label}
  </button>
);

/** Intro text, with shortcuts to the first few categories on wide screens. */
const HomeHeader = ({ categories, selected, onToggleCategory }) => (
  <header className="mb-6 flex flex-col gap-1.5 sm:mb-7 lg:mb-8">
    <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-brand-700">
      New collection
    </p>
    <div className="flex flex-col gap-3 sm:gap-4 lg:flex-row lg:items-end lg:justify-between">
      <div className="min-w-0">
        <h1 className="text-2xl font-bold tracking-tight text-ink-900 sm:text-3xl lg:text-[32px] lg:leading-[1.15]">
          Discover everyday essentials
        </h1>
        <p className="mt-2 max-w-xl text-sm leading-relaxed text-ink-600">
          A curated selection of clothing, accessories, jewelery and electronics
          — from trusted brands, at fair prices.
        </p>
      </div>
      <div className="hidden gap-2 lg:flex lg:flex-wrap lg:justify-end">
        {categories.slice(0, QUICK_CATEGORY_COUNT).map((category) => (
          <CategoryPill
            key={category.id}
            label={category.label}
            active={selected.includes(category.value)}
            onClick={() => onToggleCategory(category.value)}
          />
        ))}
      </div>
    </div>
  </header>
);

export default HomeHeader;
