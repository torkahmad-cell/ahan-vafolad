import test from "node:test";
import assert from "node:assert/strict";
import { canTransition, assertTransition } from "../../src/lib/mirsst-state.js";
test("MIRSST requires payment confirmation before delivery authorization", () => {
  assert.equal(canTransition("arrived","delivery_authorized"), false);
  assert.equal(canTransition("payment_confirmed","delivery_authorized"), true);
});
test("terminal trade states cannot be reopened", () => {
  assert.equal(canTransition("closed","in_transit"), false);
  assert.throws(() => assertTransition("closed","in_transit"));
});
