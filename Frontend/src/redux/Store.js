import { configureStore } from "@reduxjs/toolkit";
import cartReducer from "./Slices/CartSlice";
import wishlistReducer from "./Slices/WishlistSlice";
import authReducer, { endSession } from "./Slices/AuthSlice";
import { saveGuestCart } from "../services/cartStorage";
import { onSessionExpired } from "../services/session";
import { saveWishlist } from "../services/wishlistStorage";

export const store = configureStore({
  reducer: {
    cart: cartReducer,
    wishlist: wishlistReducer,
    auth: authReducer,
  },
});

onSessionExpired(() => store.dispatch(endSession()));

// Keep the guest cart in localStorage. While we're still checking a saved
// sign-in, or once signed in, the server owns the cart, so skip saving.
store.subscribe(() => {
  const { auth, cart } = store.getState();
  if (!auth.checking && !auth.user) saveGuestCart(cart.cart);
});

// Keep the wishlist in localStorage too, but only write when it changed
let savedIds = store.getState().wishlist.ids;
store.subscribe(() => {
  const { ids } = store.getState().wishlist;
  if (ids === savedIds) return;
  savedIds = ids;
  saveWishlist(ids);
});
