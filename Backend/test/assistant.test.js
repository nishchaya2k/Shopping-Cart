import { test } from "node:test";
import assert from "node:assert/strict";
import express from "express";

import { runAssistant } from "../src/assistant/agent.js";
import { parseHistory } from "../src/assistant/history.js";
import { createRateLimiter } from "../src/assistant/rateLimit.js";
import {
  createGeminiProvider,
  toGeminiContents,
  toGeminiTools,
} from "../src/assistant/providers/gemini.js";
import { makeChatHandler } from "../src/controllers/assistant.controller.js";
import { errorHandler } from "../src/middlewares/error.middleware.js";
import { MAX_TOOL_STEPS } from "../src/assistant/config.js";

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

test("rate limiter: per minute, per day, one at a time", () => {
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

  limiter.start("c");
  assert.equal(limiter.check("c").ok, false);
  limiter.finish("c");
  assert.ok(limiter.check("c").ok);
});

/* ---------- Gemini adapter ---------- */

test("gemini: converts messages and keeps the model's own parts", () => {
  const raw = [
    { functionCall: { name: "view_cart", args: {} }, thoughtSignature: "sig" },
  ];
  const contents = toGeminiContents([
    { role: "user", text: "cart?" },
    {
      role: "assistant",
      text: "",
      toolCalls: [{ name: "view_cart", args: {} }],
      raw,
    },
    { role: "tool", results: [{ name: "view_cart", output: { items: [] } }] },
    { role: "assistant", text: "Your cart is empty." },
  ]);
  assert.deepEqual(contents[0], { role: "user", parts: [{ text: "cart?" }] });
  assert.equal(contents[1].role, "model");
  assert.equal(contents[1].parts, raw);
  assert.deepEqual(contents[2].parts[0], {
    functionResponse: {
      name: "view_cart",
      response: { result: { items: [] } },
    },
  });
  assert.deepEqual(contents[3], {
    role: "model",
    parts: [{ text: "Your cart is empty." }],
  });
});

test("gemini: streams text, skips thoughts, returns tool calls", async () => {
  let request;
  const client = {
    models: {
      generateContentStream: async (req) => {
        request = req;
        return (async function* () {
          yield {
            candidates: [
              { content: { parts: [{ text: "thinking", thought: true }] } },
            ],
          };
          yield { candidates: [{ content: { parts: [{ text: "Let me " }] } }] };
          yield {
            candidates: [
              {
                content: {
                  parts: [
                    { text: "check." },
                    {
                      functionCall: {
                        name: "search_products",
                        args: { query: "ring" },
                      },
                    },
                  ],
                },
              },
            ],
          };
        })();
      },
    },
  };
  const provider = createGeminiProvider({ client, model: "test-model" });
  const deltas = [];
  const reply = await provider.streamTurn({
    system: "sys",
    messages: [{ role: "user", text: "rings" }],
    tools: [
      {
        name: "search_products",
        description: "d",
        parameters: { type: "object", properties: {} },
      },
    ],
    onText: (d) => deltas.push(d),
  });

  assert.equal(request.model, "test-model");
  assert.equal(request.config.systemInstruction, "sys");
  assert.equal(
    request.config.tools[0].functionDeclarations[0].name,
    "search_products"
  );
  assert.deepEqual(deltas, ["Let me ", "check."]);
  assert.equal(reply.text, "Let me check.");
  assert.deepEqual(reply.toolCalls, [
    { id: undefined, name: "search_products", args: { query: "ring" } },
  ]);
  assert.equal(reply.raw.length, 4);
});

test("gemini: a 429 becomes a friendly busy error", async () => {
  const client = {
    models: {
      generateContentStream: async () => {
        const error = new Error("quota");
        error.status = 429;
        throw error;
      },
    },
  };
  const provider = createGeminiProvider({ client, retryDelayMs: 1 });
  await assert.rejects(
    provider.streamTurn({
      system: "",
      messages: [{ role: "user", text: "x" }],
    }),
    (error) => error.statusCode === 429 && /busy/.test(error.message)
  );
});

test("gemini: no API key means the assistant isn't set up", () => {
  assert.throws(() => createGeminiProvider({ apiKey: "" }), /GEMINI_API_KEY/);
});

/* ---------- HTTP route ---------- */

const startServer = async (handler) => {
  const app = express();
  app.use(express.json());
  app.use((req, res, next) => {
    req.user = USER;
    next();
  });
  app.post("/chat", handler);
  app.use(errorHandler);
  const server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  return { server, url: `http://127.0.0.1:${server.address().port}/chat` };
};

const post = (url, body) =>
  fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

test("route streams Server-Sent Events", async () => {
  const handler = makeChatHandler({
    limiter: createRateLimiter(),
    providerFactory: () => ({}),
    run: async ({ emit, user }) => {
      assert.equal(user, USER);
      emit("text", { delta: "Hello" });
      emit("display", { type: "cart", cart: { items: [] } });
    },
  });
  const { server, url } = await startServer(handler);
  try {
    const res = await post(url, { messages: [{ role: "user", text: "hi" }] });
    assert.equal(res.status, 200);
    assert.match(res.headers.get("content-type"), /text\/event-stream/);
    const body = await res.text();
    assert.match(body, /event: text\ndata: {"delta":"Hello"}/);
    assert.match(body, /event: display/);
    assert.match(body, /event: done/);
  } finally {
    server.close();
  }
});

test("route sends errors during the stream as an error event", async () => {
  const { ApiError } = await import("../src/utils/ApiError.js");
  const handler = makeChatHandler({
    limiter: createRateLimiter(),
    providerFactory: () => ({}),
    run: async () => {
      throw new ApiError(429, "The assistant is busy right now.");
    },
  });
  const { server, url } = await startServer(handler);
  try {
    const body = await (
      await post(url, { messages: [{ role: "user", text: "hi" }] })
    ).text();
    assert.match(
      body,
      /event: error\ndata: {"message":"The assistant is busy right now."}/
    );
    assert.doesNotMatch(body, /event: done/);
  } finally {
    server.close();
  }
});

test("route returns 429 JSON when rate limited, 400 for bad input", async () => {
  const handler = makeChatHandler({
    limiter: createRateLimiter({ perMinute: 1 }),
    providerFactory: () => ({}),
    run: async () => {},
  });
  const { server, url } = await startServer(handler);
  try {
    const ok = await post(url, { messages: [{ role: "user", text: "hi" }] });
    await ok.text();
    const limited = await post(url, {
      messages: [{ role: "user", text: "hi" }],
    });
    assert.equal(limited.status, 429);
    assert.ok(limited.headers.get("retry-after"));
    assert.equal((await limited.json()).success, false);

    const bad = await post(url, { messages: [] });
    assert.equal(bad.status, 400);
  } finally {
    server.close();
  }
});

test("gemini: moves to the next model when one isn't found", async () => {
  const tried = [];
  const client = {
    models: {
      generateContentStream: async (req) => {
        tried.push(req.model);
        if (req.model === "retired-model") {
          const error = new Error("models/retired-model is not found");
          error.status = 404;
          throw error;
        }
        return (async function* () {
          yield { candidates: [{ content: { parts: [{ text: "Hi" }] } }] };
        })();
      },
    },
  };
  const provider = createGeminiProvider({ client, model: "retired-model" });
  const reply = await provider.streamTurn({
    system: "",
    messages: [{ role: "user", text: "x" }],
  });
  assert.equal(reply.text, "Hi");
  assert.deepEqual(tried, ["retired-model", "gemini-3.5-flash"]);
  // The working model is kept for the next question
  assert.equal(provider.model, "gemini-3.5-flash");
});

test("gemini: other errors name Gemini's status", async () => {
  const client = {
    models: {
      generateContentStream: async () => {
        const error = new Error("internal");
        error.status = 500;
        throw error;
      },
    },
  };
  const provider = createGeminiProvider({ client, retryDelayMs: 1 });
  await assert.rejects(
    provider.streamTurn({
      system: "",
      messages: [{ role: "user", text: "x" }],
    }),
    (error) =>
      error.statusCode === 502 && /Gemini error 500/.test(error.message)
  );
});

test("gemini: tools without inputs send no schema", () => {
  const [{ functionDeclarations }] = toGeminiTools([
    {
      name: "view_cart",
      description: "d",
      parameters: { type: "object", properties: {} },
    },
    {
      name: "search",
      description: "d",
      parameters: { type: "object", properties: { q: { type: "string" } } },
    },
  ]);
  assert.equal(functionDeclarations[0].parametersJsonSchema, undefined);
  assert.ok(functionDeclarations[1].parametersJsonSchema);
});

const failingClient = (failures) => {
  const tried = [];
  return {
    tried,
    models: {
      generateContentStream: async (req) => {
        tried.push(req.model);
        const status = failures(req.model, tried.length);
        if (status) {
          const error = new Error(`error ${status}`);
          error.status = status;
          throw error;
        }
        return (async function* () {
          yield { candidates: [{ content: { parts: [{ text: "ok" }] } }] };
        })();
      },
    },
  };
};

test("gemini: a busy model (503) is retried, then the next model is used", async () => {
  const client = failingClient((model) =>
    model === "gemini-3.5-flash" ? 503 : 0
  );
  const provider = createGeminiProvider({ client, retryDelayMs: 1 });
  const reply = await provider.streamTurn({
    system: "",
    messages: [{ role: "user", text: "x" }],
  });
  assert.equal(reply.text, "ok");
  assert.deepEqual(client.tried, [
    "gemini-3.5-flash",
    "gemini-3.5-flash",
    "gemini-2.5-flash",
  ]);
  // Busy is temporary: the first model stays first for the next question
  assert.equal(provider.model, "gemini-3.5-flash");
});

test("gemini: a one-off 503 succeeds on retry", async () => {
  const client = failingClient((model, n) => (n === 1 ? 503 : 0));
  const provider = createGeminiProvider({ client, retryDelayMs: 1 });
  const reply = await provider.streamTurn({
    system: "",
    messages: [{ role: "user", text: "x" }],
  });
  assert.equal(reply.text, "ok");
  assert.deepEqual(client.tried, ["gemini-3.5-flash", "gemini-3.5-flash"]);
});

test("gemini: out of quota (429) moves straight to the next model", async () => {
  const client = failingClient((model) =>
    model === "gemini-3.5-flash" ? 429 : 0
  );
  const provider = createGeminiProvider({ client, retryDelayMs: 1 });
  await provider.streamTurn({
    system: "",
    messages: [{ role: "user", text: "x" }],
  });
  assert.deepEqual(client.tried, ["gemini-3.5-flash", "gemini-2.5-flash"]);
});

test("gemini: gives up after a few tries", async () => {
  const client = failingClient(() => 503);
  const provider = createGeminiProvider({ client, retryDelayMs: 1 });
  await assert.rejects(
    provider.streamTurn({
      system: "",
      messages: [{ role: "user", text: "x" }],
    }),
    /Gemini error 503/
  );
  assert.equal(client.tried.length, 5);
});

test("gemini: no retry once text has reached the buyer", async () => {
  let calls = 0;
  const client = {
    models: {
      generateContentStream: async () => {
        calls += 1;
        return (async function* () {
          yield { candidates: [{ content: { parts: [{ text: "Half" }] } }] };
          const error = new Error("dropped");
          error.status = 503;
          throw error;
        })();
      },
    },
  };
  const provider = createGeminiProvider({ client, retryDelayMs: 1 });
  await assert.rejects(
    provider.streamTurn({ system: "", messages: [{ role: "user", text: "x" }] })
  );
  assert.equal(calls, 1);
});

test("gemini: asks for minimal thinking, per model family", async () => {
  const configs = [];
  const client = {
    models: {
      generateContentStream: async (req) => {
        configs.push([req.model, req.config.thinkingConfig]);
        if (req.model === "gemini-3.5-flash") {
          const error = new Error("busy");
          error.status = 503;
          throw error;
        }
        return (async function* () {
          yield { candidates: [{ content: { parts: [{ text: "ok" }] } }] };
        })();
      },
    },
  };
  const provider = createGeminiProvider({ client, retryDelayMs: 1 });
  await provider.streamTurn({
    system: "",
    messages: [{ role: "user", text: "x" }],
  });
  assert.deepEqual(configs.at(0), [
    "gemini-3.5-flash",
    { thinkingLevel: "MINIMAL" },
  ]);
  assert.deepEqual(configs.at(-1), ["gemini-2.5-flash", { thinkingBudget: 0 }]);
});

test("gemini: a model that refuses the thinking setting gets its default", async () => {
  const configs = [];
  const client = {
    models: {
      generateContentStream: async (req) => {
        configs.push(req.config.thinkingConfig);
        if (req.config.thinkingConfig) {
          const error = new Error(
            "thinking_level is not supported by this model"
          );
          error.status = 400;
          throw error;
        }
        return (async function* () {
          yield { candidates: [{ content: { parts: [{ text: "ok" }] } }] };
        })();
      },
    },
  };
  const provider = createGeminiProvider({ client, retryDelayMs: 1 });
  const reply = await provider.streamTurn({
    system: "",
    messages: [{ role: "user", text: "x" }],
  });
  assert.equal(reply.text, "ok");
  assert.deepEqual(configs, [{ thinkingLevel: "MINIMAL" }, undefined]);
  // Remembered for the next call
  await provider.streamTurn({
    system: "",
    messages: [{ role: "user", text: "x" }],
  });
  assert.equal(configs.length, 3);
});
