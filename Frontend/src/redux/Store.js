import { configureStore } from "@reduxjs/toolkit";
import cartReducer from "./Slices/CartSlice";
import wishlistReducer from "./Slices/WishlistSlice";
import authReducer from "./Slices/AuthSlice";
import { saveGuestCart } from "../services/cartStorage";

export const store = configureStore({
  reducer: {
    cart: cartReducer,
    wishlist: wishlistReducer,
    auth: authReducer,
  },
});

// Keep the guest cart in localStorage. While we're still checking a saved
// sign-in, or once signed in, the server owns the cart, so skip saving.
store.subscribe(() => {
  const { auth, cart } = store.getState();
  if (!auth.checking && !auth.user) saveGuestCart(cart.cart);
});
