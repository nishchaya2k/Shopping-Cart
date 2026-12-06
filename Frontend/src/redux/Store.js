import { configureStore } from "@reduxjs/toolkit";
import { CartSlice } from "./Slices/CartSlice";
import wishlistReducer from "./Slices/WishlistSlice";

export const store = configureStore({
  reducer: {
    cart: CartSlice.reducer,
    wishlist: wishlistReducer,
  },
});
