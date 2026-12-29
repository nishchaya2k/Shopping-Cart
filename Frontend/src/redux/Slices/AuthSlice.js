import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { toast } from "react-hot-toast";
import * as authApi from "../../services/authApi";
import { SESSION_EXPIRED } from "../../services/session";
import { fetchCart, mergeGuestCart, resetCart } from "./CartSlice";

// After sign in / sign up: remember the user, then move the guest cart
// into their saved cart. A failed merge doesn't block signing in.
const finishSignIn = async (user, dispatch) => {
  dispatch(AuthSlice.actions.signedIn(user));
  await dispatch(mergeGuestCart());
  return user;
};

// On app start: ask the backend who is signed in. An error means a guest.
export const loadCurrentUser = createAsyncThunk(
  "auth/load",
  async (_, { dispatch }) => {
    const user = await authApi.getCurrentUser();
    dispatch(fetchCart());
    return user;
  },
);

export const login = createAsyncThunk(
  "auth/login",
  async (credentials, { dispatch, rejectWithValue }) => {
    let result;
    try {
      result = await authApi.loginUser(credentials);
    } catch (err) {
      return rejectWithValue(err.message);
    }
    return finishSignIn(result.user, dispatch);
  },
);

export const register = createAsyncThunk(
  "auth/register",
  async (details, { dispatch, rejectWithValue }) => {
    let result;
    try {
      result = await authApi.registerUser(details);
    } catch (err) {
      return rejectWithValue(err.message);
    }
    return finishSignIn(result.user, dispatch);
  },
);

// Only the backend can delete the login cookies, so if it can't be reached
// the user stays signed in and sees the error.
export const logout = createAsyncThunk(
  "auth/logout",
  async (_, { dispatch, rejectWithValue }) => {
    try {
      await authApi.logoutUser();
    } catch (err) {
      return rejectWithValue(err.message);
    }
    dispatch(resetCart());
    return null;
  },
);

/** The session ended by itself: sign out here and say why. */
export const endSession = () => (dispatch, getState) => {
  if (!getState().auth.user) return;
  dispatch(resetCart());
  dispatch(AuthSlice.actions.signedOut());
  toast.error(SESSION_EXPIRED, { id: SESSION_EXPIRED });
};

const AuthSlice = createSlice({
  name: "auth",
  initialState: {
    user: null,
    // true until the first loadCurrentUser finishes
    checking: true,
  },
  reducers: {
    signedIn: (state, action) => {
      state.user = action.payload;
    },
    signedOut: (state) => {
      state.user = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadCurrentUser.fulfilled, (state, action) => {
        state.user = action.payload;
        state.checking = false;
      })
      .addCase(loadCurrentUser.rejected, (state) => {
        state.user = null;
        state.checking = false;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.user = action.payload;
      })
      .addCase(register.fulfilled, (state, action) => {
        state.user = action.payload;
      })
      .addCase(logout.fulfilled, (state) => {
        state.user = null;
      });
  },
});

// Replace the saved user, e.g. after they become a seller
export const { signedIn } = AuthSlice.actions;

export default AuthSlice.reducer;
