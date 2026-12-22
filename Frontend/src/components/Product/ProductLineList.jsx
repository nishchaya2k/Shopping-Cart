import React from "react";
import Card from "../ui/Card";

/** Card with one product row per child, divided by lines. */
const ProductLineList = ({ label, className, children }) => (
  <Card as="section" aria-label={label} className={className}>
    <ul className="divide-y divide-ink-200/70">
      {React.Children.map(children, (row) => (
        <li className="px-5 py-5 sm:px-6">{row}</li>
      ))}
    </ul>
  </Card>
);

export default ProductLineList;
