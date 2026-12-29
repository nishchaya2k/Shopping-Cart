import axios from "axios";
import { BASE_URL } from "../config/api";

export const SESSION_EXPIRED =
  "Your session has expired. Please sign in again.";

let expiredListener = () => {};

/** Called when the session has ended and can't be renewed (see Store.js). */
export const onSessionExpired = (listener) => {
  expiredListener = listener;
};

const requestNewCookies = async () => {
  try {
    await axios.post(`${BASE_URL}/users/refresh-token`, null, {
      withCredentials: true,
      timeout: 8000,
    });
  } catch (err) {
    // Only a 401 ends the session. If the server is down, stay signed in.
    if (err.response?.status === 401) {
      err.response.data = { message: SESSION_EXPIRED };
      expiredListener();
    }
    throw err;
  }
};

// Each refresh token works only once, so open tabs take turns
const waitForOtherTabs = (task) =>
  navigator.locks ? navigator.locks.request("refresh-session", task) : task();

let refreshing = null;

/**
 * Gets new login cookies. Requests that fail at the same moment share one
 * refresh. Throws if the session can't be renewed.
 */
export const refreshSession = () => {
  refreshing ??= waitForOtherTabs(requestNewCookies).finally(() => {
    refreshing = null;
  });
  return refreshing;
};
