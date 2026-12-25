/**
 * Joins CSS class names into one string and skips empty ones:
 * joinClassNames("btn", isActive && "btn-active") -> "btn btn-active"
 */
export const joinClassNames = (...classNames) =>
  classNames.filter(Boolean).join(" ");
