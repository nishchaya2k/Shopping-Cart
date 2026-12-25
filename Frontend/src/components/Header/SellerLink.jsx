import React from "react";
import { NavLink } from "react-router-dom";
import { useSelector } from "react-redux";
import { FiShoppingBag } from "react-icons/fi";

import { joinClassNames } from "../../utils/joinClassNames";
import { isSeller } from "../../utils/userRoles";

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

export default SellerLink;
