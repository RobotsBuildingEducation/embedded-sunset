import test from "node:test";
import assert from "node:assert/strict";
import { gameGrade, gameAnswer, gameReady, gameKind } from "./games.js";
import { puzzle } from "./puzzles.js";

test("a repair uses the assembled code and rejects a broken replacement", () => {
  const step = {
    gameKey: "score",
    isFixBug: true,
    question: { answer: "let score = 1;\nscore += 1;" },
  };
  assert.equal(gameReady(step, {}), false);
  assert.equal(gameGrade(step, { 0: "const" }).isCorrect, false);
  assert.equal(gameGrade(step, { 0: "let" }).isCorrect, true);
  assert.equal(gameAnswer(step, { 0: "let" }), step.question.answer);
});

test("one part supplies both the opening and closing tags", () => {
  const step = {
    gameKey: "article",
    isFillCodeBlanks: true,
    question: {
      template: "<{{h2}}>Hi</{{h2}}><{{button}}>Go</{{button}}>",
      answer: { h2: "h2", button: "button" },
    },
  };
  assert.deepEqual(puzzle(step, false).order, [0, 0, 1, 1]);
  assert.equal(gameReady(step, { 0: "h2" }), false);
  assert.equal(gameGrade(step, { 0: "h2", 1: "button" }).isCorrect, true);
});

test("the terminal needs the whole command and never executes it", () => {
  const step = {
    gameKey: "clone",
    isCode: true,
    isTerminal: true,
    question: {},
  };
  const right = ["git", "clone", "https://github.com/example/web-app.git"];
  assert.equal(gameKind(step), "shell");
  assert.equal(gameGrade(step, right.slice(0, 2)), null);
  assert.equal(gameGrade(step, ["git", "init", right[2]]).isCorrect, false);
  assert.equal(gameAnswer(step, right), right.join(" "));
  assert.equal(gameGrade(step, right).isCorrect, true);
});

test("sorting uses the authored option identity, including explicit no votes", () => {
  const step = {
    isMultipleAnswerChoice: true,
    question: { options: ["a", "b", "c"], answer: ["a", "c"] },
  };
  assert.equal(gameReady(step, { 0: true, 2: true }), false);
  assert.equal(gameGrade(step, { 2: true, 1: false, 0: true }).isCorrect, true);
  assert.equal(
    gameGrade(step, { 2: false, 1: false, 0: true }).isCorrect,
    false,
  );
});

test("the decoder preserves spaces, case and repeated characters", () => {
  const step = { isSingleLineText: true, question: { answer: "git commit" } };
  assert.equal(gameGrade(step, [0, 1, 2, 3, 4, 6, 5, 7, 8]).isCorrect, true);
  assert.equal(gameGrade(step, [1, 0, 2, 3, 4, 5, 6, 7, 8]).isCorrect, false);
});

test("written reports require an experiment and a response and still use tutor grading", () => {
  const step = { isText: true, gameKey: "mutation", question: {} };
  assert.equal(gameReady(step, { message: "text" }), false);
  assert.equal(gameReady(step, { test: 1, message: "  " }), false);
  const report = { test: 0, message: "They share a reference." };
  assert.equal(gameReady(step, report), true);
  assert.equal(gameAnswer(step, report), report.message);
  assert.equal(gameGrade(step, report), null);
});

test("line scanners accept both numerical and array answer keys", () => {
  for (const answer of [2, [2]]) {
    const step = { isRelevantLine: true, question: { answer } };
    assert.equal(gameGrade(step, [1]).isCorrect, false);
    assert.equal(gameGrade(step, [2]).isCorrect, true);
  }
});
