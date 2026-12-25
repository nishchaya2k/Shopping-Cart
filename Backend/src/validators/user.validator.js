import { ApiError } from "../utils/ApiError.js";
import { toText } from "../utils/parse.js";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD_LENGTH = 8;
// bcrypt only uses the first 72 bytes of a password
const MAX_PASSWORD_BYTES = 72;

const readCredentials = (body) => ({
  email: toText(body?.email).toLowerCase(),
  password: String(body?.password ?? ""),
});

/** { email, password }, or a 400. */
export const readLoginForm = (body) => {
  const credentials = readCredentials(body);
  if (!credentials.email || !credentials.password) {
    throw new ApiError(400, "Email and password are required");
  }
  return credentials;
};

/** { fullName, email, password }, or a 400. */
export const readRegisterForm = (body) => {
  const fullName = toText(body?.fullName);
  const { email, password } = readCredentials(body);

  if (!fullName || !email || !password) {
    throw new ApiError(400, "Full name, email and password are required");
  }
  if (!EMAIL_REGEX.test(email)) {
    throw new ApiError(400, "Please enter a valid email address");
  }
  if (password.length < MIN_PASSWORD_LENGTH) {
    throw new ApiError(
      400,
      `Password must be at least ${MIN_PASSWORD_LENGTH} characters`
    );
  }
  if (Buffer.byteLength(password) > MAX_PASSWORD_BYTES) {
    throw new ApiError(400, "Password is too long");
  }
  return { fullName, email, password };
};
