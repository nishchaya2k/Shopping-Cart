import React, { useEffect, useState } from "react";
import { NavLink } from "react-router-dom";
import { useSelector } from "react-redux";
import { FiHeart, FiShoppingBag, FiShoppingCart } from "react-icons/fi";

import AccountMenu from "./AccountMenu";
import SearchBar from "./SearchBar";
import useCart from "../../hooks/useCart";
import useSearch from "../../hooks/useSearch";
import useWishlist from "../../hooks/useWishlist";
import { joinClassNames } from "../../utils/joinClassNames";
import { isSeller } from "../../utils/userRoles";

/** Shop icon and name. Opens the Home page. */
const Logo = () => (
  <NavLink
    to="/"
    className={joinClassNames(
      "group inline-flex items-center gap-3.5 sm:gap-4 select-none rounded-lg py-1 pr-1",
      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-500/25",
      "min-w-0 shrink",
    )}
    aria-label="Shopping Cart — home"
  >
    <span
      aria-hidden
      className="relative inline-flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow-soft ring-1 ring-inset ring-white/10 transition-transform duration-200 ease-out group-hover:scale-[1.02]"
    >
      <FiShoppingBag className="h-4 w-4" />
    </span>
    <span className="flex min-w-0 flex-col gap-1 leading-tight">
      <span className="text-[15px] font-semibold tracking-tight text-ink-900">
        Shopping Cart
      </span>
      <span className="text-[10px] font-medium uppercase tracking-[0.2em] text-ink-400">
        Storefront
      </span>
    </span>
  </NavLink>
);

/**
 * Navbar link: "Become a Seller" for shoppers and guests,
 * "Seller dashboard" once the user is a seller.
 */
const SellerLink = () => {
  const user = useSelector((state) => state.auth.user);
  const seller = isSeller(user);
  const label = seller ? "Seller dashboard" : "Become a Seller";

  return (
    <NavLink
      to={seller ? "/seller" : "/seller/register"}
      aria-label={label}
      className={({ isActive }) =>
        joinClassNames(
          "inline-flex h-10 shrink-0 items-center gap-2 rounded-lg px-2.5 text-sm font-medium text-ink-600 transition-colors duration-150 hover:bg-ink-50 hover:text-ink-900",
          isActive && "text-ink-900",
        )
      }
    >
      <FiShoppingBag className="h-[1.15rem] w-[1.15rem]" strokeWidth={1.75} />
      <span className="hidden xl:inline">{label}</span>
    </NavLink>
  );
};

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

/**
 * Sticky top navbar: logo, search, seller link, wishlist, cart and account.
 */
const Navbar = () => {
  const [scrolled, setScrolled] = useState(false);
  const search = useSearch();
  const { count: cartCount } = useCart();
  const { count: wishlistCount } = useWishlist();

  // Show a shadow under the navbar once the page is scrolled
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={joinClassNames(
        "sticky top-0 z-40 w-full bg-white/85 backdrop-blur-xl",
        "border-b transition-[box-shadow,border-color] duration-200 ease-smooth",
        scrolled
          ? "border-ink-200/80 shadow-nav"
          : "border-ink-100/80 shadow-none",
      )}
    >
      <div className="container-page">
        {/* Row 1: logo, search (wide screens), links */}
        <div className="flex h-16 items-center gap-3 sm:gap-4 lg:gap-6">
          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            {/* Empty space left of the logo on phones */}
            <span className="h-10 w-10 shrink-0 md:hidden" aria-hidden />
            <Logo />
          </div>

          {/* Empty space between the logo and the search box */}
          <div
            aria-hidden
            className="hidden shrink-0 md:block md:w-[300px] lg:w-[320px]"
          />

          <div className="ml-auto hidden min-w-0 max-w-md flex-1 md:block md:pl-2 lg:max-w-lg lg:pl-6 xl:max-w-xl">
            <SearchBar {...search} />
          </div>

          <div className="flex shrink-0 items-center gap-1 sm:gap-1.5">
            <SellerLink />
            <HeaderIconLink
              to="/wishlist"
              label={`Wishlist, ${wishlistCount} saved`}
              icon={FiHeart}
              count={wishlistCount}
            />
            <HeaderIconLink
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
          <SearchBar {...search} inputId="navbar-search-mobile" />
        </div>
      </div>
    </header>
  );
};

export default Navbar;
