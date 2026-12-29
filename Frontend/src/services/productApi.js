import { fetchDataFromApi } from "./api";

// Public shop data. If our backend is down, these answer from
// fakestoreapi.com instead (see fetchDataFromApi).
export const getProducts = (filters) => fetchDataFromApi("products", filters);
export const getProduct = (id) => fetchDataFromApi(`products/${id}`);
export const getRelatedProducts = (id, limit) =>
  fetchDataFromApi(`products/${id}/related`, { limit });
export const getCategories = () => fetchDataFromApi("categories");

// Products that go well with the ones in the cart. cartIds: "id1,id2"
export const getCartSuggestions = (cartIds, limit) =>
  fetchDataFromApi("products/suggestions", { ids: cartIds, limit });
