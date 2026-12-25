import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import * as cartApi from "../../services/cartApi";
import { clearGuestCart, loadGuestCart } from "../../services/cartStorage";
import { getQuantityError } from "../../utils/cartLimits";

/**
 * state.cart.cart is a list of { item: product, quantity }.
 *
 * Signed in: every change goes to the server, and the server's cart
 * replaces ours. Guest: changes happen here and are saved to localStorage
 * (see Store.js).
 */

// Server returns [{ product, quantity }]; we keep [{ item, quantity }]
const convertServerCart = (serverCart) =>
  serverCart.items.map(({ product, quantity }) => ({
    item: product,
    quantity,
  }));

const isSignedIn = (getState) => Boolean(getState().auth.user);

const findQuantity = (getState, productId) =>
  getState().cart.cart.find((entry) => entry.item.id === productId)?.quantity ??
  0;

/* ---------- thunks used by components ---------- */

export const addToCart = createAsyncThunk(
  "cart/add",
  async ({ product, quantity = 1 }, { getState, rejectWithValue }) => {
    const error = getQuantityError(
      product,
      findQuantity(getState, product.id) + quantity,
    );
    if (error) return rejectWithValue(error);

    if (!isSignedIn(getState)) return { local: "add", product, quantity };
    try {
      return { server: await cartApi.addItem(product.id, quantity) };
    } catch (err) {
      return rejectWithValue(err.message);
    }
  },
);

export const setQuantity = createAsyncThunk(
  "cart/setQuantity",
  async ({ product, quantity }, { getState, rejectWithValue }) => {
    const error = getQuantityError(product, quantity);
    if (error) return rejectWithValue(error);

    if (!isSignedIn(getState)) return { local: "set", product, quantity };
    try {
      return { server: await cartApi.updateItem(product.id, quantity) };
    } catch (err) {
      return rejectWithValue(err.message);
    }
  },
);

export const removeFromCart = createAsyncThunk(
  "cart/remove",
  async (product, { getState, rejectWithValue }) => {
    if (!isSignedIn(getState)) return { local: "remove", product };
    try {
      return { server: await cartApi.removeItem(product.id) };
    } catch (err) {
      return rejectWithValue(err.message);
    }
  },
);

/* ---------- thunks used when signing in ---------- */

// Load the saved cart (app start, already signed in)
export const fetchCart = createAsyncThunk("cart/fetch", async () => ({
  server: await cartApi.getCart(),
}));

// Right after sign in: move the guest cart into the saved cart
export const mergeGuestCart = createAsyncThunk(
  "cart/merge",
  async (_, { getState }) => {
    const items = getState().cart.cart.map((entry) => ({
      productId: entry.item.id,
      quantity: entry.quantity,
    }));
    const server = await cartApi.mergeCart(items);
    clearGuestCart();
    return { server };
  },
);

/* ---------- slice ---------- */

// One handler for every thunk result: server cart, or a local change
const applyResult = (state, { payload }) => {
  if (payload.server) {
    state.cart = convertServerCart(payload.server);
    return;
  }

  const { local, product, quantity } = payload;
  const entry = state.cart.find((cartItem) => cartItem.item.id === product.id);

  if (local === "add") {
    if (entry) entry.quantity += quantity;
    else state.cart.push({ item: product, quantity });
  } else if (local === "set" && entry) {
    entry.quantity = quantity;
  }
  if (local === "remove" || (local === "set" && quantity === 0)) {
    state.cart = state.cart.filter(
      (cartItem) => cartItem.item.id !== product.id,
    );
  }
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
      .addCase(addToCart.fulfilled, applyResult)
      .addCase(setQuantity.fulfilled, applyResult)
      .addCase(removeFromCart.fulfilled, applyResult)
      .addCase(fetchCart.fulfilled, applyResult)
      .addCase(mergeGuestCart.fulfilled, applyResult);
  },
});

export const { resetCart } = CartSlice.actions;
export default CartSlice.reducer;
