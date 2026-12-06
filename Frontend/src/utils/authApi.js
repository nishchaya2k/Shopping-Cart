import { apiRequest } from "./api";

export const registerUser = (body) =>
  apiRequest("post", "/users/register", body);
export const loginUser = (body) => apiRequest("post", "/users/login", body);
export const logoutUser = () => apiRequest("post", "/users/logout");
export const refreshToken = () => apiRequest("post", "/users/refresh-token");
export const getCurrentUser = () => apiRequest("get", "/users/me");
