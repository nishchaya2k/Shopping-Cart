import { test } from "node:test";
import assert from "node:assert/strict";
import express from "express";

import { makeChatHandler } from "../src/controllers/assistant.controller.js";
import { errorHandler } from "../src/middlewares/error.middleware.js";
import { createRateLimiter } from "../src/assistant/rateLimit.js";

const USER = { _id: "64b000000000000000000001", fullName: "Test Buyer" };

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

// The first run ignores the abort until release(), like a slow database lookup
const startSlowServer = () => {
  let release;
  const gate = new Promise((resolve) => {
    release = resolve;
  });
  let runs = 0;
  const handler = makeChatHandler({
    limiter: createRateLimiter(),
    providerFactory: () => ({}),
    run: async ({ emit }) => {
      runs += 1;
      if (runs === 1) await gate;
      else emit("text", { delta: "Second answer" });
    },
  });
  return startServer(handler).then((started) => ({ ...started, release }));
};

const QUESTION = { messages: [{ role: "user", text: "hi" }] };

test("route answers a new question while an old one is still ending", async () => {
  const { server, url, release } = await startSlowServer();
  try {
    const controller = new AbortController();
    await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(QUESTION),
      signal: controller.signal,
    });
    controller.abort();

    const second = await post(url, QUESTION);
    assert.equal(second.status, 200);
    assert.match(await second.text(), /Second answer[^]*event: done/);
  } finally {
    release();
    server.close();
  }
});

test("route tells a chat that is still open why its answer stopped", async () => {
  const { server, url, release } = await startSlowServer();
  try {
    const first = await post(url, QUESTION);
    await (await post(url, QUESTION)).text();
    release();
    const body = await first.text();
    assert.match(body, /event: error[^]*you asked a new question/);
    assert.doesNotMatch(body, /event: done/);
  } finally {
    release();
    server.close();
  }
});
