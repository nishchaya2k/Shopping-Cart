import { api, toError } from "./api";

/**
 * Calls to /users. These never use the fake store fallback: if the backend
 * is down, signing in simply isn't available.
 */
const request = async (method, url, body) => {
  try {
    const { data } = await api.request({ method, url, data: body });
    return data.data;
  } catch (err) {
    if (!err.response) {
      throw new Error("Can't reach the server. Please try again later.");
    }
    throw toError(err);
  }
};

export const registerUser = (body) => request("post", "/users/register", body);
export const loginUser = (body) => request("post", "/users/login", body);
export const logoutUser = () => request("post", "/users/logout");
export const refreshToken = () => request("post", "/users/refresh-token");
export const getCurrentUser = () => request("get", "/users/me");
