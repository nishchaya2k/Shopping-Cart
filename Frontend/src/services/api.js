import axios from "axios";
import { fetchFromFakeStore } from "./fakeStoreFallback";
import { refreshSession, SESSION_EXPIRED } from "./session";
import { getSignInMarker } from "./signInMarker";
import { BASE_URL } from "../config/api";

// Turned on when the backend can't be reached (see fetchDataFromApi)
let useFallbackOnly = false;

export const api = axios.create({
  baseURL: BASE_URL,
  withCredentials: true,
  timeout: 8000,
});

// The browser adds the login cookies by itself. We only note which sign-in
// the request belongs to, for the 401 handling below.
api.interceptors.request.use((config) => {
  config.signInMarker = getSignInMarker();
  return config;
});

// A 401 here means a wrong password, not an expired session
const NO_REFRESH = ["/users/login", "/users/register"];

// Login expired mid-visit: renew it and send the request again
api.interceptors.response.use(undefined, async (err) => {
  const { config, response } = err;
  if (
    response?.status !== 401 ||
    !config.signInMarker ||
    config.retried ||
    NO_REFRESH.includes(config.url)
  ) {
    throw err;
  }

  if (await refreshSession(config.signInMarker)) {
    return api({ ...config, retried: true });
  }
  if (!getSignInMarker()) response.data = { message: SESSION_EXPIRED };
  throw err;
});

const cleanParams = (params) =>
  Object.fromEntries(
    Object.entries(params ?? {}).filter(
      ([, value]) => value !== undefined && value !== null && value !== "",
    ),
  );

export const createApiError = (err) => {
  const error = new Error(
    err?.response?.data?.message ||
      err?.message ||
      "Something went wrong. Please try again.",
  );
  error.status = err?.response?.status ?? err?.status;
  return error;
};

// Backend unreachable (no response) or a 5xx means "backend is broken".
// 4xx (bad id, not found, bad filter) is a real answer and is shown as-is.
const isBackendFailure = (err) => !err.response || err.response.status >= 500;

const fromFallback = async (endpoint, params) => {
  try {
    return await fetchFromFakeStore(endpoint, params);
  } catch (err) {
    throw createApiError(err);
  }
};

/**
 * GET an API endpoint and return the `data` field of the backend's
 * ApiResponse ({ statusCode, data, message, success }).
 *
 * If the backend is down or returns a server error, the same request is
 * answered from fakestoreapi.com instead (see fakeStoreFallback.js).
 *
 * @param {string} endpoint - e.g. "products" or "products/123"
 * @param {object} [params] - query params, empty values are dropped
 * @param {AbortSignal} [signal]
 */
export const fetchDataFromApi = async (endpoint, params, signal) => {
  const query = cleanParams(params);

  if (useFallbackOnly) return fromFallback(endpoint, query);

  try {
    const { data } = await api.get(`/${endpoint}`, { params: query, signal });
    return data.data;
  } catch (err) {
    if (axios.isCancel(err)) throw err;
    if (!isBackendFailure(err)) throw createApiError(err);

    console.warn(
      `Backend request failed (${err.message}), using fakestoreapi.com instead.`,
    );
    // Backend is unreachable: stop retrying it for the rest of this visit
    if (!err.response) useFallbackOnly = true;
    return fromFallback(endpoint, query);
  }
};

/**
 * Request for signed-in features (auth, cart, orders). These never use the
 * fake store fallback: if the backend is down, the feature isn't available.
 */
export const apiRequest = async (method, url, body, config = {}) => {
  try {
    const { data } = await api.request({ method, url, data: body, ...config });
    return data.data;
  } catch (err) {
    if (!err.response) {
      throw new Error("Can't reach the server. Please try again later.");
    }
    throw createApiError(err);
  }
};
