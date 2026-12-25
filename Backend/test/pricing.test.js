import { test } from "node:test";
import assert from "node:assert/strict";

import { nextStatus, orderStatusFromItems } from "../src/utils/orderStatus.js";
import { calculateTotals } from "../src/utils/priceTotals.js";

test("totals: adds shipping under the free shipping limit, and tax", () => {
  assert.deepEqual(calculateTotals([{ price: 0.1, quantity: 3 }]), {
    itemCount: 3,
    subtotal: 0.3,
    shipping: 5.99,
    tax: 0.02,
    total: 6.31,
  });
});

test("totals: ships free from $50, and an empty cart costs nothing", () => {
  assert.equal(calculateTotals([{ price: 25, quantity: 2 }]).shipping, 0);
  assert.equal(calculateTotals([]).total, 0);
});

test("order status follows the item that is least far along", () => {
  const status = (...items) =>
    orderStatusFromItems(items.map((item) => ({ status: item })));
  assert.equal(status("shipped", "delivered"), "shipped");
  assert.equal(status("cancelled", "delivered"), "delivered");
  assert.equal(status("cancelled"), "cancelled");
});

test("next status stops at delivered", () => {
  assert.equal(nextStatus("placed"), "shipped");
  assert.equal(nextStatus("delivered"), null);
  assert.equal(nextStatus("cancelled"), null);
});
