import { RATE_LIMIT_PER_DAY, RATE_LIMIT_PER_MINUTE } from "./config.js";

const MINUTE = 60 * 1000;
const DAY = 24 * 60 * MINUTE;

/**
 * Small in-memory limiter, per key (the buyer's id).
 * check(key) returns { ok: true } or { ok: false, retryAfter (seconds), message }.
 * Also allows one question at a time per buyer (start/finish).
 */
export const createRateLimiter = ({
  perMinute = RATE_LIMIT_PER_MINUTE,
  perDay = RATE_LIMIT_PER_DAY,
  now = () => Date.now(),
} = {}) => {
  const hits = new Map(); // key -> timestamps within the last day
  const busy = new Set();

  const prune = (key) => {
    const cutoff = now() - DAY;
    const list = (hits.get(key) ?? []).filter((t) => t > cutoff);
    if (list.length) hits.set(key, list);
    else hits.delete(key);
    return list;
  };

  return {
    check(key) {
      if (busy.has(key)) {
        return {
          ok: false,
          retryAfter: 2,
          message: "Please wait for the current answer to finish.",
        };
      }
      const list = prune(key);
      const lastMinute = list.filter((t) => t > now() - MINUTE);
      if (lastMinute.length >= perMinute) {
        return {
          ok: false,
          retryAfter: Math.ceil((lastMinute[0] + MINUTE - now()) / 1000),
          message: "You're sending messages quickly. Please wait a moment.",
        };
      }
      if (list.length >= perDay) {
        return {
          ok: false,
          retryAfter: Math.ceil((list[0] + DAY - now()) / 1000),
          message:
            "You've reached today's limit for the assistant. Please try again tomorrow.",
        };
      }
      list.push(now());
      hits.set(key, list);
      return { ok: true };
    },
    start(key) {
      busy.add(key);
    },
    finish(key) {
      busy.delete(key);
    },
  };
};

export const assistantLimiter = createRateLimiter();
