// The access token is kept in localStorage so a page reload keeps you
// signed in. The refresh token stays in an httpOnly cookie only.
const KEY = "accessToken";

export const getAccessToken = () => localStorage.getItem(KEY);

export const setAccessToken = (token) => {
  if (token) localStorage.setItem(KEY, token);
  else localStorage.removeItem(KEY);
};

export const clearAccessToken = () => localStorage.removeItem(KEY);
