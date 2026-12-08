import { apiRequest } from "./api";

export const registerSeller = (shop) =>
  apiRequest("post", "/seller/register", shop);
export const getSellerDashboard = () => apiRequest("get", "/seller/dashboard");
