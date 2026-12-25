import React from "react";
import { FiHeart } from "react-icons/fi";
import IconButton from "../ui/IconButton";
import { joinClassNames } from "../../utils/joinClassNames";

/** Heart button, filled in when the product is saved. */
const WishlistButton = ({ saved, iconClassName = "h-4 w-4", ...rest }) => (
  <IconButton
    aria-label={saved ? "Remove from wishlist" : "Add to wishlist"}
    aria-pressed={saved}
    {...rest}
  >
    <FiHeart
      className={joinClassNames(
        "transition-colors duration-150",
        saved ? "fill-red-500 text-red-500" : "text-ink-700",
        iconClassName,
      )}
    />
  </IconButton>
);

export default WishlistButton;
