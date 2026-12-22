import axios from "axios";
import { fetchFromFakeStore } from "./fakeStoreFallback";
import { getAccessToken } from "./authToken";

const API_URL = process.env.REACT_APP_API_URL;

// Set REACT_APP_API_URL in Frontend/.env (local) or in Vercel's env settings
export const BASE_URL = API_URL || "http://localhost:8000/api/v1";

// A production build with no backend URL configured goes straight to the
// fake store, instead of trying localhost on every visitor's machine.
let useFallbackOnly = process.env.NODE_ENV === "production" && !API_URL;

export const api = axios.create({
  baseURL: BASE_URL,
  withCredentials: true,
  timeout: 8000,
});

// Send the saved access token on every request. Cookies do the same job,
// but some browsers block cookies between different domains.
api.interceptors.request.use((config) => {
  const token = getAccessToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

const cleanParams = (params) =>
  Object.fromEntries(
    Object.entries(params ?? {}).filter(
      ([, value]) => value !== undefined && value !== null && value !== "",
    ),
  );

export const toError = (err) => {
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
    throw toError(err);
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
    if (!isBackendFailure(err)) throw toError(err);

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
    throw toError(err);
  }
};
