import React from "react";
import { joinClassNames } from "../../utils/joinClassNames";

/** White rounded box. `as` changes the tag, e.g. as="section" or as={Link}. */
const Card = ({ as: Tag = "div", className, children, ...rest }) => (
  <Tag
    className={joinClassNames(
      "rounded-2xl border border-ink-200/80 bg-white shadow-card",
      className,
    )}
    {...rest}
  >
    {children}
  </Tag>
);

export default Card;
