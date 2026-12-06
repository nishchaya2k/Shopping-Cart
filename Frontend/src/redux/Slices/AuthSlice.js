import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import * as authApi from "../../utils/authApi";
import {
  clearAccessToken,
  getAccessToken,
  setAccessToken,
} from "../../utils/authToken";

// On app start: if we have a token, load the user. If the token has expired,
// try the refresh token once. Any failure just means "not signed in".
export const loadCurrentUser = createAsyncThunk("auth/load", async () => {
  if (!getAccessToken()) return null;
  try {
    return await authApi.getCurrentUser();
  } catch {
    try {
      const { user, accessToken } = await authApi.refreshToken();
      setAccessToken(accessToken);
      return user;
    } catch {
      clearAccessToken();
      return null;
    }
  }
});

export const login = createAsyncThunk(
  "auth/login",
  async (credentials, { rejectWithValue }) => {
    try {
      const { user, accessToken } = await authApi.loginUser(credentials);
      setAccessToken(accessToken);
      return user;
    } catch (err) {
      return rejectWithValue(err.message);
    }
  },
);

export const register = createAsyncThunk(
  "auth/register",
  async (details, { rejectWithValue }) => {
    try {
      const { user, accessToken } = await authApi.registerUser(details);
      setAccessToken(accessToken);
      return user;
    } catch (err) {
      return rejectWithValue(err.message);
    }
  },
);

export const logout = createAsyncThunk("auth/logout", async () => {
  try {
    await authApi.logoutUser();
  } finally {
    // Sign out locally even if the server call fails
    clearAccessToken();
  }
});

const AuthSlice = createSlice({
  name: "auth",
  initialState: {
    user: null,
    // true until the first loadCurrentUser finishes
    checking: true,
  },
  reducers: {},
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

export default AuthSlice.reducer;
