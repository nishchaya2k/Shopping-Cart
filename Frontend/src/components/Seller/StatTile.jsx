import React from "react";
import { Link } from "react-router-dom";

const TILE_CLASSES =
  "block rounded-2xl border border-ink-200/80 bg-white p-5 shadow-card";

/** A number with a label, e.g. "Products 0". With `to`, it's a link. */
const StatTile = ({ label, value, to }) => {
  const content = (
    <>
      <p className="text-xs font-medium uppercase tracking-wider text-ink-500">
        {label}
      </p>
      <p className="mt-2 text-2xl font-bold tracking-tight text-ink-900">
        {value}
      </p>
    </>
  );

  return to ? (
    <Link
      to={to}
      className={`${TILE_CLASSES} transition-shadow hover:shadow-card-hover`}
    >
      {content}
    </Link>
  ) : (
    <div className={TILE_CLASSES}>{content}</div>
  );
};

export default StatTile;
