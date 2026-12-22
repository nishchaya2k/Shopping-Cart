import React from "react";
import { cn } from "../../utils/cn";

/** The main heading of a page. */
const PageTitle = ({ className, children }) => (
  <h1
    className={cn(
      "text-2xl font-bold tracking-tight text-ink-900 sm:text-3xl",
      className,
    )}
  >
    {children}
  </h1>
);

export default PageTitle;
