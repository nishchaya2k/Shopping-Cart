import { useDispatch, useSelector } from "react-redux";
import { clearWishlist, toggleWishlist } from "../redux/Slices/WishlistSlice";

/** The saved product ids, and actions to change them. */
const useWishlist = () => {
  const dispatch = useDispatch();
  const ids = useSelector((state) => state.wishlist.ids);

  return {
    ids,
    count: ids.length,
    has: (productId) => ids.includes(productId),
    toggle: (productId) => dispatch(toggleWishlist(productId)),
    clear: () => dispatch(clearWishlist()),
  };
};

export default useWishlist;
