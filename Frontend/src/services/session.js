import axios from "axios";
import {
  clearSignInMarker,
  getSignInMarker,
  setSignInMarker,
} from "./signInMarker";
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

const renewSession = async (oldMarker) => {
  // Another request or tab already renewed (or ended) the session
  const current = getSignInMarker();
  if (current !== oldMarker) return Boolean(current);

  try {
    await axios.post(`${BASE_URL}/users/refresh-token`, null, {
      withCredentials: true,
      timeout: 8000,
    });
    setSignInMarker();
    return true;
  } catch (err) {
    // Only a refusal ends the session. If the server is down, stay signed in.
    if (err.response?.status === 401) {
      clearSignInMarker();
      expiredListener();
    }
    return false;
  }
};

/**
 * Renews the login cookies with the refresh token cookie.
 * `oldMarker` is the sign-in marker from when the refused request was sent.
 * Returns true if the request can be sent again.
 */
export const refreshSession = (oldMarker) =>
  oneAtATime(() => renewSession(oldMarker));
