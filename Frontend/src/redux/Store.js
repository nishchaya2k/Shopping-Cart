import { configureStore } from "@reduxjs/toolkit";
import { CartSlice } from "./Slices/CartSlice";
import wishlistReducer from "./Slices/WishlistSlice";
import authReducer from "./Slices/AuthSlice";

export const store = configureStore({
  reducer: {
    cart: CartSlice.reducer,
    wishlist: wishlistReducer,
    auth: authReducer,
  },
});
