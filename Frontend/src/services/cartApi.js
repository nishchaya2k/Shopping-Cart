import { apiRequest } from "./api";

// Saved cart of the signed-in user. Every call returns { items, totals }.
export const getCart = () => apiRequest("get", "/cart");
export const addItem = (productId, quantity) =>
  apiRequest("post", "/cart/items", { productId, quantity });
export const updateItem = (productId, quantity) =>
  apiRequest("patch", `/cart/items/${productId}`, { quantity });
export const removeItem = (productId) =>
  apiRequest("delete", `/cart/items/${productId}`);
export const mergeCart = (items) =>
  apiRequest("post", "/cart/merge", { items });
