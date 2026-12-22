import React from "react";
import { cn } from "../../utils/cn";

/** White rounded box. `as` changes the tag, e.g. as="section" or as={Link}. */
const Card = ({ as: Tag = "div", className, children, ...rest }) => (
  <Tag
    className={cn(
      "rounded-2xl border border-ink-200/80 bg-white shadow-card",
      className,
    )}
    {...rest}
  >
    {children}
  </Tag>
);

export default Card;
