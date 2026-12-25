import React from "react";
import { Link } from "react-router-dom";
import { FiArrowLeft } from "react-icons/fi";
import { joinClassNames } from "../../utils/joinClassNames";

/** "← My orders" link above a page's heading. */
const BackLink = ({ to, className = "mb-4", children }) => (
  <Link
    to={to}
    className={joinClassNames(
      "inline-flex items-center gap-1.5 text-sm text-ink-600 hover:text-ink-900",
      className,
    )}
  >
    <FiArrowLeft className="h-4 w-4" />
    {children}
  </Link>
);

export default BackLink;
