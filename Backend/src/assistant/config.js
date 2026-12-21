// Settings for the shopping assistant (POST /api/v1/assistant/chat).
// The API key and model come from env vars, see README.md.

// Which AI provider to use. Only "gemini" exists today; add another file in
// ./providers and list it in ./providers/index.js to switch.
export const ASSISTANT_PROVIDER = (
  process.env.ASSISTANT_PROVIDER || "gemini"
).toLowerCase();

// Most rounds of tool calls the assistant may make for one question. After
// that it has to answer with what it has.
export const MAX_TOOL_STEPS = 5;
// Most tool calls the model may ask for at once in one round
export const MAX_TOOL_CALLS_PER_STEP = 4;

// What the browser may send back as chat history (it is kept in the
// browser only, for this visit)
export const MAX_HISTORY_MESSAGES = 20;
export const MAX_MESSAGE_LENGTH = 1000; // a question from the buyer
export const MAX_HISTORY_TEXT_LENGTH = 4000; // an earlier assistant reply
export const MAX_SHOWN_PRODUCTS = 12; // products remembered per reply

// Per buyer. Kept in memory, so on serverless hosts each instance counts on
// its own: treat these as a guard against loops and abuse, not exact quotas.
export const RATE_LIMIT_PER_MINUTE = 8;
export const RATE_LIMIT_PER_DAY = 150;

// Tool limits
export const MAX_SEARCH_RESULTS = 8;
export const MAX_COMPARE_PRODUCTS = 5;
export const MAX_ORDERS_LISTED = 10;
