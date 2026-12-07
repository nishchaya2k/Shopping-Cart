import React, { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useLocation } from "react-router-dom";
import { toast } from "react-hot-toast";
import { FiLogOut, FiPackage, FiUser } from "react-icons/fi";

import { logout } from "../../redux/Slices/AuthSlice";
import { cn } from "../../utils/cn";

const TRIGGER_CLASS =
  "ml-0.5 inline-flex h-10 shrink-0 items-center gap-2 rounded-lg border border-ink-200/90 bg-white pl-1.5 pr-1.5 text-sm font-medium text-ink-700 transition-[border-color,background-color,transform] duration-150 hover:border-ink-300 hover:bg-ink-50 active:scale-[0.99] lg:pr-3";

const Avatar = ({ children }) => (
  <span className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-gradient-to-br from-ink-700 to-ink-900 text-xs font-semibold text-white shadow-xs">
    {children}
  </span>
);

/**
 * Navbar account area.
 * Guest: a "Sign in" link. Signed in: first name, with a menu to log out.
 */
const AccountMenu = () => {
  const dispatch = useDispatch();
  const location = useLocation();
  const { user, checking } = useSelector((state) => state.auth);
  const [open, setOpen] = useState(false);
  const menuRef = useRef(null);

  // Close the menu on outside click or Escape
  useEffect(() => {
    if (!open) return undefined;
    const onClick = (e) => {
      if (!menuRef.current?.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  // Avoid flashing "Sign in" while we check a saved session
  if (checking) return <span className="ml-0.5 h-10 w-10" aria-hidden />;

  if (!user) {
    return (
      <Link
        to="/login"
        state={{ from: location.pathname }}
        aria-label="Sign in"
        className={TRIGGER_CLASS}
      >
        <Avatar>
          <FiUser className="h-3.5 w-3.5" strokeWidth={1.75} />
        </Avatar>
        <span className="hidden lg:inline">Sign in</span>
      </Link>
    );
  }

  const firstName = user.fullName.split(" ")[0];

  const onLogout = async () => {
    setOpen(false);
    await dispatch(logout());
    toast("Signed out", { icon: "👋" });
  };

  return (
    <div ref={menuRef} className="relative">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Account, signed in as ${user.fullName}`}
        onClick={() => setOpen((v) => !v)}
        className={TRIGGER_CLASS}
      >
        <Avatar>{firstName.charAt(0).toUpperCase()}</Avatar>
        <span className="hidden max-w-[8rem] truncate lg:inline">
          {firstName}
        </span>
      </button>

      {open && (
        <div
          role="menu"
          className={cn(
            "absolute right-0 top-12 z-50 w-60 rounded-xl border border-ink-200/80 bg-white p-1.5 shadow-card-hover",
            "animate-fade-in",
          )}
        >
          <div className="px-3 py-2">
            <p className="truncate text-sm font-semibold text-ink-900">
              {user.fullName}
            </p>
            <p className="truncate text-xs text-ink-500">{user.email}</p>
          </div>
          <div className="my-1 h-px bg-ink-100" />
          <Link
            to="/orders"
            role="menuitem"
            onClick={() => setOpen(false)}
            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-ink-700 hover:bg-ink-50"
          >
            <FiPackage className="h-4 w-4" />
            My orders
          </Link>
          <button
            type="button"
            role="menuitem"
            onClick={onLogout}
            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-ink-700 hover:bg-ink-50"
          >
            <FiLogOut className="h-4 w-4" />
            Sign out
          </button>
        </div>
      )}
    </div>
  );
};

export default AccountMenu;
