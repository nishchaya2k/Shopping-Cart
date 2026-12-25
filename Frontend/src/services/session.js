import axios from "axios";
import {
  clearAccessToken,
  getAccessToken,
  setAccessToken,
} from "./tokenStorage";
import { BASE_URL } from "../config/api";

export const SESSION_EXPIRED =
  "Your session has expired. Please sign in again.";

let expiredListener = () => {};

/** Called when the session has ended and can't be renewed (see Store.js). */
export const onSessionExpired = (listener) => {
  expiredListener = listener;
};

// A refresh token works only once, so two refreshes must never overlap,
// not even from two tabs. Browsers without Web Locks just run it.
const oneAtATime = (task) =>
  navigator.locks ? navigator.locks.request("refresh-session", task) : task();

const renewAccessToken = async (expiredToken) => {
  // Another request or tab already renewed (or ended) the session
  const current = getAccessToken();
  if (current !== expiredToken) return Boolean(current);

  try {
    const { data } = await axios.post(`${BASE_URL}/users/refresh-token`, null, {
      withCredentials: true,
      timeout: 8000,
    });
    setAccessToken(data.data.accessToken);
    return true;
  } catch (err) {
    // Only a refusal ends the session. If the server is down, stay signed in.
    if (err.response?.status === 401) {
      clearAccessToken();
      expiredListener();
    }
    return false;
  }
};

/**
 * Gets a new access token with the refresh token cookie.
 * `expiredToken` is the one the server just refused.
 * Returns true if there is a working token to try again with.
 */
export const refreshSession = (expiredToken) =>
  oneAtATime(() => renewAccessToken(expiredToken));
