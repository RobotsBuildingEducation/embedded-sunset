import test from "node:test";
import assert from "node:assert/strict";
import {
  blankKeys,
  blankVoiceInstructions,
  blanksFromVoiceReply,
} from "./blankVoice.js";

const doorPlate = {
  questionText: "Declare doorPlate as a constant with a value of 25.",
  template: "{{keyword}} doorPlate = 25;",
  blanks: [{ key: "keyword", hint: "A variable keyword" }],
};

const loop = {
  template: "for (let i = {{start}}; i < {{end}}; i++) {\n  placeRung({{start}});\n}",
  blanks: [{ key: "start" }, { key: "end" }],
};

test("blank names come from the list and the template, once each", () => {
  assert.deepEqual(blankKeys(loop), ["start", "end"]);
  assert.deepEqual(blankKeys({ template: "{{a}} + {{b}}" }), ["a", "b"]);
});

test("the request shows the AI the template, the names and the hints", () => {
  const text = blankVoiceInstructions(doorPlate);
  assert.match(text, /\[\[keyword\]\] doorPlate = 25;/);
  assert.match(text, /"keyword"/);
  assert.match(text, /keyword: A variable keyword/);
  assert.match(text, /Declare doorPlate/);
});

test("a JSON reply fills the blanks", () => {
  assert.deepEqual(
    blanksFromVoiceReply('{"keyword": "const"}', doorPlate, {}),
    { keyword: "const" },
  );
  assert.deepEqual(
    blanksFromVoiceReply('```json\n{"start": 1, "end": "4"}\n```', loop, null),
    { start: "1", end: "4" },
  );
});

test("only the blanks the reply names change, and unknown names are ignored", () => {
  assert.deepEqual(
    blanksFromVoiceReply('{"end": "4", "extra": "x"}', loop, { start: "0" }),
    { start: "0", end: "4" },
  );
});

test("a reply in code is matched against the template", () => {
  assert.deepEqual(
    blanksFromVoiceReply("const doorPlate = 25;", doorPlate, {}),
    { keyword: "const" },
  );
  assert.deepEqual(
    blanksFromVoiceReply(
      "```js\nfor (let i = 1; i < 4; i++) {\n    placeRung(1);\n}\n```",
      loop,
      {},
    ),
    { start: "1", end: "4" },
  );
});

test("a bare word fills a lone blank", () => {
  assert.deepEqual(blanksFromVoiceReply("`let`", doorPlate, {}), {
    keyword: "let",
  });
});

test("an unreadable reply changes nothing", () => {
  assert.equal(blanksFromVoiceReply("I am not sure.\nTry again.", loop, {}), undefined);
  assert.equal(blanksFromVoiceReply("", doorPlate, {}), undefined);
});
