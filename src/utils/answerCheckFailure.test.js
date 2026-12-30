import assert from "node:assert/strict";
import test from "node:test";
import fs from "node:fs";
import { nip19 } from "nostr-tools";

const SRC = new URL("../", import.meta.url);
const app = fs.readFileSync(new URL("App.jsx", SRC), "utf8");

function lift(name) {
  const start = app.indexOf(`  const ${name} = `);
  assert.notEqual(start, -1, `App.jsx still has ${name}`);
  return app.slice(start, app.indexOf("\n  };\n", start) + 6);
}

for (const isAILearningMode of [false, true]) {
  test(`a check that fails hands the answer back (${isAILearningMode ? "after the course" : "course"})`, async () => {
    const seen = [];
    const { submitQuestionGradingPrompt } = new Function(
      "scope",
      `const { isAILearningMode, submitGradingPrompt, setIsSending, showAlert, hideAlert, setTimeout,
        translation, userLanguage, continuingLearningStateRef } = scope;
      ${lift("reportCheckFailed")}
      ${lift("submitQuestionGradingPrompt")}
      return { submitQuestionGradingPrompt };`,
    )({
      isAILearningMode,
      submitGradingPrompt: async () => {
        throw new TypeError("Failed to fetch");
      },
      setIsSending: (value) => seen.push(["checking", value]),
      showAlert: (status, message) => seen.push([status, message]),
      hideAlert: () => {},
      setTimeout: () => {},
      translation: { en: { "ai.checkFailed": "Try again" } },
      userLanguage: "en",
      continuingLearningStateRef: { current: { summary: "" } },
    });

    await submitQuestionGradingPrompt([{ role: "user", content: "x" }]);
    assert.deepEqual(seen, [["checking", false], ["warning", "Try again"]]);
  });
}

test("every course language can say the check failed", () => {
  const source = fs.readFileSync(new URL("utility/translation.jsx", SRC), "utf8");
  const count = (key) => source.split(`"${key}":`).length - 1;
  assert.equal(count("ai.checkFailed"), count("ai.error"));
});

test("no secret key is written in the app's code", () => {
  for (const file of fs.readdirSync(SRC, { recursive: true })) {
    if (!/\.(js|jsx|json)$/.test(file)) continue;
    const found = fs.readFileSync(new URL(file, SRC), "utf8").match(/nsec1[02-9ac-hj-np-z]{58}/g) || [];
    const real = found.filter((key) => {
      try {
        return nip19.decode(key).type === "nsec";
      } catch {
        return false;
      }
    });
    assert.equal(real.length, 0, `${file} holds a secret key`);
  }
});
