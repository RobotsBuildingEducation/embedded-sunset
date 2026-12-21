import test from "node:test";
import assert from "node:assert/strict";
import { splitInlineCode, stripInlineCode } from "./inlineCode.js";

test("splits backtick spans from prose", () => {
  assert.deepEqual(splitInlineCode("Call `setTilt(t => t + 1)` on click."), [
    { code: false, text: "Call " },
    { code: true, text: "setTilt(t => t + 1)" },
    { code: false, text: " on click." },
  ]);
});

test("leaves text without code, or with an unmatched backtick, as prose", () => {
  assert.deepEqual(splitInlineCode("Why are variables useful?"), [{ code: false, text: "Why are variables useful?" }]);
  assert.deepEqual(splitInlineCode("A stray ` mark"), [{ code: false, text: "A stray ` mark" }]);
  assert.deepEqual(splitInlineCode(undefined), []);
});

test("strips the markers for plain text", () => {
  assert.equal(stripInlineCode("`isPresent` is `true`"), "isPresent is true");
});
