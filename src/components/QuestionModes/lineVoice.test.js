import test from "node:test";
import assert from "node:assert/strict";
import { ideaVoice, outputVoice } from "./lineVoice.js";

test("a spoken app idea becomes one tidy line", () => {
  assert.equal(ideaVoice.parse('"PlantPal, reminds me to water my plants"'), "PlantPal, reminds me to water my plants");
  assert.equal(ideaVoice.parse("```\nPlantPal\nwaters plants\n```"), "PlantPal waters plants");
  assert.equal(ideaVoice.parse("x".repeat(400)).length, 160);
});

test("an empty reply leaves the answer alone", () => {
  for (const reply of ["", "  \n ", "``````", undefined]) assert.equal(ideaVoice.parse(reply), undefined);
});

test("a prediction shows the AI the code and asks for the learner's own answer", () => {
  const { instructions } = outputVoice("console.log(2)");
  assert.match(instructions, /console\.log\(2\)/);
  assert.match(instructions, /Do not work it out/);
});
