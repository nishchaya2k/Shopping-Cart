import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import * as cartApi from "../../services/cartApi";
import { clearGuestCart, loadGuestCart } from "../../services/cartStorage";
import { getQuantityError } from "../../utils/cartLimits";

/**
 * state.cart.cart is a list of { item: product, quantity }.
 *
 * Every action below returns the new list, and the slice stores it.
 * Signed in: the server changes the cart and sends it back.
 * Guest: we change the list here, and Store.js saves it to localStorage.
 *
 * An action that fails throws an Error; useCart shows its message.
 */

// The server sends { items: [{ product, quantity }] }
const convertServerCart = (serverCart) =>
  serverCart.items.map(({ product, quantity }) => ({
    item: product,
    quantity,
  }));

// For guests: the same list with one product changed or left out
const changeQuantity = (list, product, quantity) =>
  list.map((entry) =>
    entry.item.id === product.id ? { ...entry, quantity } : entry,
  );
const withoutProduct = (list, product) =>
  list.filter((entry) => entry.item.id !== product.id);

/* ---------- used by components, through useCart ---------- */

export const addToCart = createAsyncThunk(
  "cart/add",
  async ({ product, quantity }, { getState }) => {
    const { auth, cart } = getState();
    const entry = cart.cart.find(({ item }) => item.id === product.id);
    const newQuantity = (entry?.quantity ?? 0) + quantity;

    const error = getQuantityError(product, newQuantity);
    if (error) throw new Error(error);

    if (auth.user) {
      return convertServerCart(await cartApi.addItem(product.id, quantity));
    }
    if (entry) return changeQuantity(cart.cart, product, newQuantity);
    return [...cart.cart, { item: product, quantity }];
  },
);

export const setQuantity = createAsyncThunk(
  "cart/setQuantity",
  async ({ product, quantity }, { getState }) => {
    const error = getQuantityError(product, quantity);
    if (error) throw new Error(error);

    const { auth, cart } = getState();
    if (auth.user) {
      return convertServerCart(await cartApi.updateItem(product.id, quantity));
    }
    if (quantity === 0) return withoutProduct(cart.cart, product);
    return changeQuantity(cart.cart, product, quantity);
  },
);

export const removeFromCart = createAsyncThunk(
  "cart/remove",
  async (product, { getState }) => {
    const { auth, cart } = getState();
    if (auth.user) {
      return convertServerCart(await cartApi.removeItem(product.id));
    }
    return withoutProduct(cart.cart, product);
  },
);

/* ---------- used when signing in ---------- */

// Load the saved cart (app start, already signed in)
export const fetchCart = createAsyncThunk("cart/fetch", async () =>
  convertServerCart(await cartApi.getCart()),
);

// Right after sign in: move the guest cart into the saved cart
export const mergeGuestCart = createAsyncThunk(
  "cart/merge",
  async (_, { getState }) => {
    const items = getState().cart.cart.map((entry) => ({
      productId: entry.item.id,
      quantity: entry.quantity,
    }));
    const serverCart = await cartApi.mergeCart(items);
    clearGuestCart();
    return convertServerCart(serverCart);
  },
);

/* ---------- slice ---------- */

const saveCart = (state, action) => {
  state.cart = action.payload;
};

const CartSlice = createSlice({
  name: "cart",
  initialState: {
    cart: loadGuestCart(),
  },
  reducers: {
    // On sign out: the saved cart stays on the server, the screen starts empty
    resetCart: (state) => {
      state.cart = [];
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(addToCart.fulfilled, saveCart)
      .addCase(setQuantity.fulfilled, saveCart)
      .addCase(removeFromCart.fulfilled, saveCart)
      .addCase(fetchCart.fulfilled, saveCart)
      .addCase(mergeGuestCart.fulfilled, saveCart);
  },
});

export const { resetCart } = CartSlice.actions;
export default CartSlice.reducer;
