import React from "react";
import { NavLink } from "react-router-dom";
import { joinClassNames } from "../../utils/joinClassNames";

/** Navbar icon link with a small number on it, e.g. the cart. */
const HeaderIconLink = ({
  to,
  label,
  icon: Icon,
  count,
  badgeClassName = "bg-ink-900",
}) => (
  <NavLink
    to={to}
    aria-label={label}
    className={({ isActive }) =>
      joinClassNames(
        "relative inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-ink-600 transition-colors duration-150 hover:bg-ink-50 hover:text-ink-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/50 focus-visible:ring-offset-2 active:scale-[0.97]",
        isActive && "text-ink-900",
      )
    }
  >
    <Icon className="h-[1.15rem] w-[1.15rem]" strokeWidth={1.75} />
    {count > 0 && (
      <span
        key={count} // a new number replays the pop-in animation
        className={joinClassNames(
          "absolute -right-0.5 -top-0.5 inline-flex min-h-[18px] min-w-[18px] animate-pop-in items-center justify-center rounded-full px-1 text-[10px] font-semibold leading-none text-white",
          badgeClassName,
        )}
      >
        {count}
      </span>
    )}
  </NavLink>
);

export default HeaderIconLink;
