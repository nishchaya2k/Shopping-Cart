import React from "react";
import Checkbox from "../ui/Checkbox";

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

export default CategoryFilter;
