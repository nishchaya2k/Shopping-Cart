import axios from "axios";

// Set REACT_APP_API_URL in Frontend/.env (local) or in Vercel's env settings
export const BASE_URL =
  process.env.REACT_APP_API_URL || "http://localhost:8000/api/v1";

const api = axios.create({
  baseURL: BASE_URL,
  withCredentials: true,
});

/**
 * GET an API endpoint and return the `data` field of the backend's
 * ApiResponse ({ statusCode, data, message, success }).
 * Throws an Error with the backend's message if the request fails.
 *
 * @param {string} endpoint - e.g. "products" or "products/123"
 * @param {object} [params] - query params, empty values are dropped
 * @param {AbortSignal} [signal]
 */
export const fetchDataFromApi = async (endpoint, params, signal) => {
  const cleanParams = Object.fromEntries(
    Object.entries(params ?? {}).filter(
      ([, value]) => value !== undefined && value !== null && value !== "",
    ),
  );

  try {
    const { data } = await api.get(`/${endpoint}`, {
      params: cleanParams,
      signal,
    });
    return data.data;
  } catch (err) {
    if (axios.isCancel(err)) throw err;
    const error = new Error(
      err.response?.data?.message || "Something went wrong. Please try again.",
    );
    error.status = err.response?.status;
    throw error;
  }
};
