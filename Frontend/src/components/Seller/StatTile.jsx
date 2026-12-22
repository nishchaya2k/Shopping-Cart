import React from "react";
import { Link } from "react-router-dom";
import Card from "../ui/Card";

/** A number with a label, e.g. "Products 0". With `to`, it's a link. */
const StatTile = ({ label, value, to }) => {
  const linkProps = to && {
    as: Link,
    to,
    className: "block p-5 transition-shadow hover:shadow-card-hover",
  };

  return (
    <Card className="block p-5" {...linkProps}>
      <p className="text-xs font-medium uppercase tracking-wider text-ink-500">
        {label}
      </p>
      <p className="mt-2 text-2xl font-bold tracking-tight text-ink-900">
        {value}
      </p>
    </Card>
  );
};

export default StatTile;
