import { test } from "node:test";
import assert from "node:assert/strict";

import { runAssistant } from "../src/assistant/agent.js";
import { MAX_TOOL_STEPS } from "../src/assistant/config.js";
import { parseHistory } from "../src/assistant/history.js";
import { createRateLimiter } from "../src/assistant/rateLimit.js";

const USER = { _id: "64b000000000000000000001", fullName: "Test Buyer" };
const PRODUCT_ID = "64b0000000000000000000aa";

// A provider that plays back scripted replies and records what it was sent
const scriptedProvider = (replies) => {
  const calls = [];
  return {
    calls,
    streamTurn: async (input) => {
      calls.push({ ...input, messages: [...input.messages] });
      const reply = replies[Math.min(calls.length - 1, replies.length - 1)];
      if (reply.text) input.onText(reply.text);
      return {
        text: reply.text ?? "",
        toolCalls: reply.toolCalls ?? [],
        raw: [],
      };
    },
  };
};

const collect = () => {
  const events = [];
  return { events, emit: (event, data) => events.push({ event, data }) };
};

/* ---------- agent loop ---------- */

test("runs a tool, sends its cards, then streams the answer", async () => {
  const provider = scriptedProvider([
    {
      toolCalls: [{ id: "1", name: "search_products", args: { query: "bag" } }],
    },
    { text: "I found a backpack." },
  ]);
  const ran = [];
  const { events, emit } = collect();

  const result = await runAssistant({
    user: USER,
    history: [{ role: "user", text: "any bags?" }],
    provider,
    emit,
    executeTool: async (name, args, ctx) => {
      ran.push({ name, args, userId: ctx.user._id });
      return {
        output: { products: [{ productId: PRODUCT_ID }] },
        display: { type: "products", products: [{ id: PRODUCT_ID }] },
      };
    },
  });

  assert.equal(result.text, "I found a backpack.");
  assert.deepEqual(ran, [
    { name: "search_products", args: { query: "bag" }, userId: USER._id },
  ]);
  assert.deepEqual(
    events.map((e) => e.event),
    ["tool", "display", "text"]
  );
  // The second model call saw the tool result
  const second = provider.calls[1].messages;
  assert.equal(second.at(-1).role, "tool");
  assert.equal(second.at(-1).results[0].name, "search_products");
});

test("stops calling tools after the step limit and forces an answer", async () => {
  const provider = scriptedProvider([
    { toolCalls: [{ name: "view_cart", args: {} }], text: "" },
  ]);
  let toolRuns = 0;
  const { emit } = collect();

  await runAssistant({
    user: USER,
    history: [{ role: "user", text: "loop forever" }],
    provider,
    emit,
    executeTool: async () => {
      toolRuns += 1;
      return { output: {} };
    },
  });

  assert.equal(toolRuns, MAX_TOOL_STEPS);
  assert.equal(provider.calls.length, MAX_TOOL_STEPS + 1);
  // Last call offers no tools
  assert.deepEqual(provider.calls.at(-1).tools, []);
});

test("caps tool calls in one round", async () => {
  const many = Array.from({ length: 7 }, () => ({
    name: "view_cart",
    args: {},
  }));
  const provider = scriptedProvider([{ toolCalls: many }, { text: "ok" }]);
  let toolRuns = 0;
  await runAssistant({
    user: USER,
    history: [{ role: "user", text: "hi" }],
    provider,
    emit: () => {},
    executeTool: async () => {
      toolRuns += 1;
      return { output: {} };
    },
  });
  assert.equal(toolRuns, 4);
  const results = provider.calls[1].messages.at(-1).results;
  assert.equal(results.length, 7);
  assert.ok(results[6].output.error);
});

/* ---------- history ---------- */

test("parses history and adds the products a reply showed", () => {
  const messages = parseHistory({
    messages: [
      { role: "assistant", text: "Hi! How can I help?" },
      { role: "user", text: "show me rings" },
      {
        role: "assistant",
        text: "Here are two rings.",
        products: [
          { id: PRODUCT_ID, title: "Gold ring" },
          { id: "bad", title: "x" },
        ],
      },
      { role: "user", text: "add the first one" },
    ],
  });
  assert.equal(messages.length, 3);
  assert.equal(messages[0].role, "user");
  assert.match(messages[1].text, new RegExp(`${PRODUCT_ID}: Gold ring`));
  assert.doesNotMatch(messages[1].text, /bad/);
});

test("rejects bad history", () => {
  assert.throws(() => parseHistory({}), /non-empty/);
  assert.throws(
    () => parseHistory({ messages: [{ role: "system", text: "x" }] }),
    /role/
  );
  assert.throws(
    () =>
      parseHistory({
        messages: [
          { role: "user", text: "hi" },
          { role: "assistant", text: "yo" },
        ],
      }),
    /last message/
  );
  assert.throws(
    () =>
      parseHistory({ messages: [{ role: "user", text: "x".repeat(1001) }] }),
    /under 1000/
  );
});

/* ---------- rate limit ---------- */

test("rate limiter: per minute, per day", () => {
  let now = 0;
  const limiter = createRateLimiter({
    perMinute: 2,
    perDay: 3,
    now: () => now,
  });
  assert.ok(limiter.check("a").ok);
  assert.ok(limiter.check("a").ok);
  assert.equal(limiter.check("a").ok, false);
  assert.ok(limiter.check("b").ok);
  now += 61 * 1000;
  assert.ok(limiter.check("a").ok);
  now += 61 * 1000;
  const day = limiter.check("a");
  assert.equal(day.ok, false);
  assert.match(day.message, /today/);
});

test("rate limiter: a new answer stops the one before it", () => {
  const limiter = createRateLimiter();
  const first = new AbortController();
  const second = new AbortController();
  const third = new AbortController();
  const other = new AbortController();

  limiter.start("a", first);
  limiter.start("b", other);
  assert.ok(limiter.check("a").ok);
  limiter.start("a", second);
  assert.ok(first.signal.aborted);
  assert.equal(other.signal.aborted, false);

  // The first one ending late must not hide the second
  limiter.finish("a", first);
  limiter.start("a", third);
  assert.ok(second.signal.aborted);
});

test("agent: lookups in one round run side by side, results stay in order", async () => {
  const events = [];
  let seen;
  let round = 0;
  const provider = {
    streamTurn: async ({ messages, onText }) => {
      round += 1;
      if (round === 1) {
        return { text: "", toolCalls: [{ name: "slow" }, { name: "fast" }] };
      }
      seen = messages.at(-1).results.map((result) => result.output);
      onText("Done");
      return { text: "Done", toolCalls: [] };
    },
  };
  let finishSlow;
  const slow = new Promise((resolve) => {
    finishSlow = resolve;
  });
  const result = await runAssistant({
    user: {},
    history: [{ role: "user", text: "x" }],
    provider,
    emit: (event, data) => events.push([event, data]),
    // "slow" only ends once "fast" has run, so one by one would hang
    executeTool: async (name) => {
      if (name === "slow") await slow;
      else finishSlow();
      return { output: name, display: { type: name } };
    },
  });
  assert.deepEqual(seen, ["slow", "fast"]);
  assert.deepEqual(
    events.filter(([event]) => event === "display").map(([, d]) => d.type),
    ["slow", "fast"]
  );
  assert.equal(result.timing.modelCalls, 2);
});
