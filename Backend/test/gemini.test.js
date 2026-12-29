import { test } from "node:test";
import assert from "node:assert/strict";

import { createGeminiProvider } from "../src/assistant/providers/gemini/index.js";
import { createModelRunner } from "../src/assistant/providers/gemini/modelRunner.js";
import {
  toGeminiContents,
  toGeminiTools,
} from "../src/assistant/providers/gemini/messages.js";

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
  assert.deepEqual(tried, ["retired-model", "gemini-3.5-flash-lite"]);
  // The working model is kept for the next question
  assert.equal(provider.model, "gemini-3.5-flash-lite");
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

const QUESTION = { system: "", messages: [{ role: "user", text: "x" }] };

test("gemini: a busy (503) or used up (429) model is skipped at once, and next time", async () => {
  for (const status of [503, 429]) {
    const client = failingClient((model) =>
      model === "gemini-3.5-flash-lite" ? status : 0
    );
    const provider = createGeminiProvider({ client, retryDelayMs: 60000 });
    assert.equal((await provider.streamTurn(QUESTION)).text, "ok");
    await provider.streamTurn(QUESTION);
    assert.deepEqual(client.tried, [
      "gemini-3.5-flash-lite",
      "gemini-3.1-flash-lite",
      "gemini-3.1-flash-lite",
    ]);
  }
});

test("gemini: a rested model is tried first again", async () => {
  const fail = (status, message) => async () => {
    throw Object.assign(new Error(message), { status });
  };
  const options = { hasSentText: () => false };
  const restOf = async (status, message) => {
    let time = 0;
    const runner = createModelRunner({ now: () => time });
    const first = runner.current;
    let calls = 0;
    await runner.run(() => (calls++ ? "ok" : fail(status, message)()), options);
    assert.notEqual(runner.current, first);
    while (runner.current !== first) time += 1000;
    return time / 1000;
  };
  assert.equal(await restOf(503, "busy"), 30);
  assert.equal(await restOf(429, "GenerateRequestsPerMinute"), 60);
  assert.equal(await restOf(429, "GenerateRequestsPerDay"), 3600);
});

test("gemini: busy models get a second go when all have failed", async () => {
  const client = failingClient((model, n) => (n <= 4 ? 503 : 0));
  const provider = createGeminiProvider({ client, retryDelayMs: 1 });
  assert.equal((await provider.streamTurn(QUESTION)).text, "ok");
  assert.equal(client.tried[4], client.tried[0]);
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
        if (req.model !== "gemini-2.5-flash") {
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
  for (const model of ["gemini-2.5-flash", undefined]) {
    const provider = createGeminiProvider({ client, model, retryDelayMs: 1 });
    await provider.streamTurn(QUESTION).catch(() => {});
  }
  assert.deepEqual(configs[0], ["gemini-2.5-flash", { thinkingBudget: 0 }]);
  assert.deepEqual(configs[1], [
    "gemini-3.5-flash-lite",
    { thinkingLevel: "MINIMAL" },
  ]);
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
