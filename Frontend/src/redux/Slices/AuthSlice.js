import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { toast } from "react-hot-toast";
import * as authApi from "../../services/authApi";
import {
  clearAccessToken,
  getAccessToken,
  setAccessToken,
} from "../../services/tokenStorage";
import { SESSION_EXPIRED } from "../../services/session";
import { fetchCart, mergeGuestCart, resetCart } from "./CartSlice";

// After sign in / sign up: remember the user, then move the guest cart
// into their saved cart. A failed merge doesn't block signing in.
const finishSignIn = async (user, accessToken, dispatch) => {
  setAccessToken(accessToken);
  dispatch(AuthSlice.actions.signedIn(user));
  await dispatch(mergeGuestCart());
  return user;
};

// On app start: if we have a token, load the user. Any failure just means
// "not signed in". (An expired token is renewed on the way, see api.js.)
const getSavedUser = async () => {
  if (!getAccessToken()) return null;
  try {
    return await authApi.getCurrentUser();
  } catch {
    return null;
  }
};

export const loadCurrentUser = createAsyncThunk(
  "auth/load",
  async (_, { dispatch }) => {
    const user = await getSavedUser();
    if (user) dispatch(fetchCart());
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
    return finishSignIn(result.user, result.accessToken, dispatch);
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
    return finishSignIn(result.user, result.accessToken, dispatch);
  },
);

export const logout = createAsyncThunk(
  "auth/logout",
  async (_, { dispatch }) => {
    try {
      await authApi.logoutUser();
    } finally {
      // Sign out locally even if the server call fails
      clearAccessToken();
      dispatch(resetCart());
    }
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
      })
      .addCase(logout.rejected, (state) => {
        state.user = null;
      });
  },
});

// Replace the saved user, e.g. after they become a seller
export const { signedIn } = AuthSlice.actions;

export default AuthSlice.reducer;
