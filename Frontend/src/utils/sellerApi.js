import { apiRequest } from "./api";

// Image uploads can take a while, so they get more time than normal requests
const UPLOAD_TIMEOUT = 60000;

export const registerSeller = (shop) =>
  apiRequest("post", "/seller/register", shop);
export const getSellerDashboard = () => apiRequest("get", "/seller/dashboard");

export const getMyProducts = () => apiRequest("get", "/seller/products");
export const deleteProduct = (id) =>
  apiRequest("delete", `/seller/products/${id}`);

/**
 * Adds a product (no id) or updates one (with id).
 * `fields` are the form values; `imageFile` is optional when updating.
 */
export const saveProduct = (id, fields, imageFile) => {
  const form = new FormData();
  Object.entries(fields).forEach(([name, value]) => form.append(name, value));
  if (imageFile) form.append("image", imageFile);

  return id
    ? apiRequest("patch", `/seller/products/${id}`, form, {
        timeout: UPLOAD_TIMEOUT,
      })
    : apiRequest("post", "/seller/products", form, { timeout: UPLOAD_TIMEOUT });
};

// Orders with my products. status: "placed" | "shipped" | "delivered" (optional)
export const getSellerOrders = (status) =>
  apiRequest("get", "/seller/orders", undefined, {
    params: status ? { status } : undefined,
  });
export const getSellerOrder = (orderId) =>
  apiRequest("get", `/seller/orders/${orderId}`);

/**
 * Moves my items in an order to `status` ("shipped" or "delivered").
 * With productId only that item, otherwise all my items one step behind.
 */
export const updateSellerOrderStatus = (orderId, status, productId) =>
  apiRequest("patch", `/seller/orders/${orderId}`, { status, productId });
