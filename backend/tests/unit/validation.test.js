import test from "node:test";
import assert from "node:assert/strict";
import { requiredString, optionalNumber } from "../../src/lib/validation.js";
test("requiredString trims and rejects blank values", () => {
  assert.equal(requiredString("  ورق  ","title"), "ورق");
  assert.throws(() => requiredString("  ","title"));
});
test("optionalNumber rejects negative amounts", () => {
  assert.equal(optionalNumber("10","amount"), 10);
  assert.throws(() => optionalNumber("-1","amount"));
});
