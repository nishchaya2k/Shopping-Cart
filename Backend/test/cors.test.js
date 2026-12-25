import { test } from "node:test";
import assert from "node:assert/strict";
import express from "express";
import cookieParser from "cookie-parser";

import { createOriginGuards } from "../src/middlewares/cors.middleware.js";

const SHOP = "https://shop.example";
const OTHER = "https://other.example";

// Asks a small server, from `origin`, which sign-in cookie it accepted
const ask = async (crossOrigin, origin) => {
  const { allowOrigins, ignoreForeignCookies } =
    createOriginGuards(crossOrigin);
  const app = express();
  app.use(allowOrigins, cookieParser(), ignoreForeignCookies);
  app.post("/", (req, res) => res.json(req.cookies.accessToken ?? null));
  const server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  try {
    const res = await fetch(`http://127.0.0.1:${server.address().port}`, {
      method: "POST",
      headers: { Cookie: "accessToken=abc", ...(origin && { Origin: origin }) },
    });
    return {
      cookie: await res.json(),
      allowed: res.headers.get("access-control-allow-origin"),
    };
  } finally {
    server.close();
  }
};

test("a listed frontend can use the sign-in cookie", async () => {
  const list = `${SHOP}/, https://admin.example`; // trailing slash is fine
  assert.deepEqual(await ask(list, SHOP), { cookie: "abc", allowed: SHOP });
});

test("other sites can't use the sign-in cookie", async () => {
  assert.deepEqual(await ask(SHOP, OTHER), { cookie: null, allowed: null });
  assert.equal((await ask(SHOP, "null")).cookie, null);
});

test('with "*", only localhost can use the sign-in cookie', async () => {
  const other = await ask("*", OTHER);
  assert.deepEqual(other, { cookie: null, allowed: OTHER });
  assert.equal((await ask("*", "http://localhost:3000")).cookie, "abc");
  assert.equal((await ask("*", "http://localhost.evil.example")).cookie, null);
});

test("requests without an Origin keep their cookies", async () => {
  assert.equal((await ask(SHOP)).cookie, "abc");
});
