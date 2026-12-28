// On Vercel, /api is passed on to the backend (see vercel.json), so the login
// cookies belong to our own site. Locally we call the backend directly; set
// REACT_APP_API_URL in Frontend/.env if it isn't on port 8000.
export const BASE_URL =
  process.env.NODE_ENV === "production"
    ? "/api/v1"
    : process.env.REACT_APP_API_URL || "http://localhost:8000/api/v1";
