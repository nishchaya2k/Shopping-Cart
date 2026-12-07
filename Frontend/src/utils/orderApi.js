import { apiRequest } from "./api";

export const placeOrder = (shippingAddress) =>
  apiRequest("post", "/orders", { shippingAddress });
export const getMyOrders = () => apiRequest("get", "/orders");
export const getOrder = (orderId) => apiRequest("get", `/orders/${orderId}`);
