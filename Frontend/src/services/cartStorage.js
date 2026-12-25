// The guest cart (not signed in) is kept in localStorage so it survives a
// page refresh. Signed-in carts live on the server instead.
const KEY = "guestCart";

export const loadGuestCart = () => {
  try {
    return JSON.parse(localStorage.getItem(KEY)) ?? [];
  } catch {
    return [];
  }
};

export const saveGuestCart = (cart) =>
  localStorage.setItem(KEY, JSON.stringify(cart));

export const clearGuestCart = () => localStorage.removeItem(KEY);
