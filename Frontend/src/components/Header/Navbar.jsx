import React, { useState } from "react";
import { FiHeart, FiMenu, FiShoppingCart, FiX } from "react-icons/fi";

import AccountMenu from "./AccountMenu";
import CountLink from "./CountLink";
import Logo from "./Logo";
import { DesktopNav, MobileNav } from "./PrimaryNav";
import SearchBar from "./SearchBar";
import SellerLink from "./SellerLink";
import IconButton from "../ui/IconButton";
import { PRIMARY_NAV } from "../../config/navigation";
import useCart from "../../hooks/useCart";
import useScrollPosition from "../../hooks/useScrollPosition";
import useWishlist from "../../hooks/useWishlist";
import { cn } from "../../utils/cn";

const HAS_NAV_LINKS = PRIMARY_NAV.length > 0;

/**
 * Sticky top navbar: logo, optional primary links, search, actions.
 * Primary links come from `PRIMARY_NAV` in `config/navigation.js` (empty = hidden).
 *
 * Search is optional — pass `searchValue` / `onSearchChange` from pages that filter by query.
 */
const Navbar = ({ searchValue = "", onSearchChange }) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const scrolled = useScrollPosition(8);
  const { count: cartCount } = useCart();
  const { count: wishlistCount } = useWishlist();

  return (
    <header
      className={cn(
        "sticky top-0 z-40 w-full bg-white/85 backdrop-blur-xl",
        "border-b transition-[box-shadow,border-color] duration-200 ease-smooth",
        scrolled
          ? "border-ink-200/80 shadow-nav"
          : "border-ink-100/80 shadow-none",
      )}
    >
      <div className="container-page">
        {/* Row 1: logo, primary nav, search (desktop), actions */}
        <div className="flex h-16 items-center gap-3 sm:gap-4 lg:gap-6">
          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            {HAS_NAV_LINKS ? (
              <IconButton
                aria-label={mobileOpen ? "Close menu" : "Open menu"}
                onClick={() => setMobileOpen((v) => !v)}
                className="shrink-0 md:hidden"
              >
                {mobileOpen ? (
                  <FiX className="h-5 w-5" />
                ) : (
                  <FiMenu className="h-5 w-5" />
                )}
              </IconButton>
            ) : (
              /* Same width as menu IconButton so logo doesn’t slide when links are empty */
              <span className="h-10 w-10 shrink-0 md:hidden" aria-hidden />
            )}
            <Logo className="min-w-0 shrink" />
          </div>

          {HAS_NAV_LINKS ? (
            <DesktopNav />
          ) : (
            /* Invisible slot ≈ former primary nav width (md+) so search/actions stay put */
            <div
              aria-hidden
              className="hidden shrink-0 md:block md:w-[300px] lg:w-[320px]"
            />
          )}

          <div className="ml-auto hidden min-w-0 max-w-md flex-1 md:block md:pl-2 lg:max-w-lg lg:pl-6 xl:max-w-xl">
            <SearchBar value={searchValue} onChange={onSearchChange} />
          </div>

          <div className="flex shrink-0 items-center gap-1 sm:gap-1.5">
            <SellerLink />
            <CountLink
              to="/wishlist"
              label={`Wishlist, ${wishlistCount} saved`}
              icon={FiHeart}
              count={wishlistCount}
            />
            <CountLink
              to="/cart"
              label={`Cart, ${cartCount} items`}
              icon={FiShoppingCart}
              count={cartCount}
              badgeClassName="bg-brand-600"
            />
            <AccountMenu />
          </div>
        </div>

        {/* Row 2: search bar on small screens */}
        <div className="pb-2.5 pt-0.5 md:hidden">
          <SearchBar
            value={searchValue}
            onChange={onSearchChange}
            inputId="navbar-search-mobile"
          />
        </div>
      </div>

      {HAS_NAV_LINKS && mobileOpen && (
        <MobileNav onClose={() => setMobileOpen(false)} />
      )}
    </header>
  );
};

export default Navbar;
