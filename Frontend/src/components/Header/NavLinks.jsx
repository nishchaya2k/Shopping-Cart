import React from "react";
import { NavLink } from "react-router-dom";
import { NAV_LINKS } from "../../config/navigation";
import { joinClassNames } from "../../utils/joinClassNames";

/** Top-level links on medium screens and up. */
export const DesktopNav = () => (
  <nav
    aria-label="Primary"
    className="hidden items-center gap-0.5 md:flex lg:gap-1"
  >
    {NAV_LINKS.map((item) => (
      <NavLink
        key={item.id}
        to={item.to}
        end
        className={({ isActive }) =>
          joinClassNames(
            "relative inline-flex h-9 items-center rounded-lg px-3 text-sm font-medium transition-colors duration-150",
            isActive
              ? "text-ink-900"
              : "text-ink-600 hover:bg-ink-50 hover:text-ink-900",
          )
        }
      >
        {({ isActive }) => (
          <>
            {item.label}
            {isActive && (
              <span
                aria-hidden
                className="pointer-events-none absolute inset-x-3 -bottom-px h-0.5 rounded-full bg-ink-900"
              />
            )}
          </>
        )}
      </NavLink>
    ))}
  </nav>
);

/** The same links as a menu under the navbar on phones. */
export const MobileNav = ({ onClose }) => (
  <div
    className="animate-fade-in border-t border-ink-100 bg-white/98 backdrop-blur-sm md:hidden"
    onClick={onClose}
  >
    <nav
      aria-label="Mobile primary"
      className="container-page flex flex-col py-1.5"
    >
      {NAV_LINKS.map((item) => (
        <NavLink
          key={item.id}
          to={item.to}
          end
          className={({ isActive }) =>
            joinClassNames(
              "rounded-lg px-3 py-2.5 text-sm font-medium transition-colors duration-150",
              isActive
                ? "bg-ink-100 text-ink-900"
                : "text-ink-700 hover:bg-ink-50",
            )
          }
        >
          {item.label}
        </NavLink>
      ))}
    </nav>
  </div>
);
