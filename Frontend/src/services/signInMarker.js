// The login itself is in httpOnly cookies, which JavaScript can't read. This
// marker only tells us "this browser is signed in, since this time". It is
// not a secret: nobody can sign in with it.
const KEY = "signedInAt";

// Older versions kept the login token here. Remove it if it's still around.
localStorage.removeItem("accessToken");

export const getSignInMarker = () => localStorage.getItem(KEY);

export const setSignInMarker = () =>
  localStorage.setItem(KEY, String(Date.now()));

export const clearSignInMarker = () => localStorage.removeItem(KEY);
