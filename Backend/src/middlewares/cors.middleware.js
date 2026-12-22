import cors from "cors";

const LOCALHOST = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;

/**
 * Two middlewares that decide what other websites may do, based on
 * CROSS_ORIGIN: a comma-separated list of frontend URLs, or "*".
 *
 * - allowOrigins: CORS headers. A listed site can call the API and read the
 *   answers. "*" lets every site do that.
 * - ignoreForeignCookies: browsers attach our sign-in cookies even when some
 *   other website sends the request, so cookies only count when the request
 *   comes from a listed site (or from localhost if CROSS_ORIGIN is "*").
 *   Without this, any website could act as the signed-in visitor.
 *
 * Use ignoreForeignCookies after cookieParser().
 */
export const createOriginGuards = (crossOrigin) => {
  const allowAll = crossOrigin === "*";
  const allowed = crossOrigin
    .split(",")
    .map((url) => url.trim().replace(/\/+$/, ""))
    .filter(Boolean);

  const isTrusted = (origin) =>
    allowAll ? LOCALHOST.test(origin) : allowed.includes(origin);

  // Browsers reject a literal "*" when credentials are sent, so for "*" we
  // reflect the request's origin instead.
  const allowOrigins = cors({
    origin: allowAll ? true : allowed,
    credentials: true,
  });

  // Browsers always send Origin on cross-site POST/PATCH/DELETE. Requests
  // without one (typed URLs, curl) keep their cookies.
  const ignoreForeignCookies = (req, res, next) => {
    const { origin } = req.headers;
    if (origin && !isTrusted(origin)) req.cookies = {};
    next();
  };

  return { allowOrigins, ignoreForeignCookies };
};
