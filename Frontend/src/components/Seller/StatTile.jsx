import React from "react";

/** A number with a label, e.g. "Products 0". */
const StatTile = ({ label, value }) => (
  <div className="rounded-2xl border border-ink-200/80 bg-white p-5 shadow-card">
    <p className="text-xs font-medium uppercase tracking-wider text-ink-500">
      {label}
    </p>
    <p className="mt-2 text-2xl font-bold tracking-tight text-ink-900">
      {value}
    </p>
  </div>
);

export default StatTile;
