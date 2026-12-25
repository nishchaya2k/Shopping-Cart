// Set REACT_APP_API_URL in Frontend/.env (local) or in Vercel's env settings
export const API_URL = process.env.REACT_APP_API_URL;

export const BASE_URL = API_URL || "http://localhost:8000/api/v1";
