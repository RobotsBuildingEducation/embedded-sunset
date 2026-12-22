import test from "node:test";
import assert from "node:assert/strict";
import { isCodeOption, markCode, onlyCode, splitInlineCode, stripInlineCode } from "./inlineCode.js";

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

test("tells a snippet from a sentence that mentions code", () => {
  assert.equal(isCodeOption("const room = `Room ${number}`;"), true);
  assert.equal(isCodeOption("rooms.map((room) => room.number)"), true);
  assert.equal(isCodeOption("`console.log` only displays a value."), false);
  assert.equal(isCodeOption("It returns the room number."), false);
});

test("a sentence stays words, even one that starts with a keyword", () => {
  assert.equal(isCodeOption("return sends data back to the caller for code to use"), false);
  assert.equal(isCodeOption("className=\"marquee-letter\" with global style sheet"), false);
  assert.equal(isCodeOption("return a + b;"), true);
  assert.equal(isCodeOption("<h1>Welcome to the new school building</h1>"), true);
  assert.equal(isCodeOption("==="), true);
  assert.equal(isCodeOption("null"), true);
});

test("marks the code in a sentence nobody marked", () => {
  assert.equal(markCode("Uses setTilt(t => t + 1) or setTilt(tilt + 1)"), "Uses `setTilt(t => t + 1)` or `setTilt(tilt + 1)`");
  assert.equal(markCode("Render the <button> with onClick"), "Render the `<button>` with `onClick`");
  assert.equal(markCode("Reads import.meta.env first"), "Reads `import.meta.env` first");
});

test("leaves names, links and marked text alone", () => {
  for (const text of ["JavaScript on an iPhone", "See https://example.com/docs(new) for more", "Call `add(1)` and mind the fooBar", "The crew is ready, e.g. today."]) {
    assert.equal(markCode(text), text);
  }
});

test("finds a text that is nothing but code", () => {
  assert.equal(onlyCode("`import x from 'x'` `x.y`"), "import x from 'x'\nx.y");
  assert.equal(onlyCode("`PUT` / `PATCH`"), "");
  assert.equal(onlyCode("words"), "");
});
