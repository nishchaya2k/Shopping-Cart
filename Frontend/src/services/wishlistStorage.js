// Saved product ids are kept in localStorage, for guests and signed-in users
// alike, so the wishlist belongs to the browser and not to the account.
const KEY = "wishlist";

// Products from the fakestoreapi.com fallback have ids like "3". They mean
// nothing to our backend (it refuses the whole list), so don't keep those.
const isBackendId = (id) => /^[0-9a-f]{24}$/.test(id);

export const loadWishlist = () => {
  try {
    return (JSON.parse(localStorage.getItem(KEY)) ?? []).filter(isBackendId);
  } catch {
    return [];
  }
};

export const saveWishlist = (ids) =>
  localStorage.setItem(KEY, JSON.stringify(ids.filter(isBackendId)));
