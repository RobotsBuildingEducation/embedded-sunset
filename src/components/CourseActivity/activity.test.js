import test from "node:test";
import assert from "node:assert/strict";
import {
  activityGrade,
  checkActivity,
  matchChoices,
  ready,
} from "./activity.js";
import { profileAccess, streamMode } from "./firebase.js";

test("matching works with only pairs and waits for every term", () => {
  const question = {
    pairs: [
      { left: "GET", right: "Read" },
      { left: "POST", right: "Create" },
    ],
    answer: { GET: "Read", POST: "Create" },
  };
  const step = { isMatchPairs: true, question };
  assert.deepEqual(matchChoices(question), ["Read", "Create"]);
  assert.equal(ready(step, { GET: "Read" }), false);
  assert.equal(checkActivity(step, { GET: "Create", POST: "Read" }), false);
  assert.equal(checkActivity(step, { POST: "Create", GET: "Read" }), true);
});

test("multi-select accepts either order, rejects additional and missing choices", () => {
  const step = {
    isMultipleAnswerChoice: true,
    lab: "declare",
    question: { answer: ["let", "const"] },
  };
  assert.equal(ready(step, []), false);
  assert.equal(checkActivity(step, ["let"]), false);
  assert.equal(checkActivity(step, ["let", "const", "style"]), false);
  assert.equal(activityGrade(step, ["const", "let"], true).grade, "100");
});

test("CSS declarations can move within the rule but cannot cross its braces", () => {
  const answer = [".navbar {", "display: flex;", "padding: 1rem;", "}"];
  const step = { isParsonsProblem: true, lab: "navbar", question: { answer } };
  assert.equal(ready(step, answer.slice(0, 3)), false);
  assert.equal(
    checkActivity(step, [answer[0], answer[2], answer[1], answer[3]]),
    true,
  );
  assert.equal(
    checkActivity(step, [answer[1], answer[0], answer[2], answer[3]]),
    false,
  );
});

test("profile access models owner, other pilot and guest separately", () => {
  assert.deepEqual(profileAccess("if request.auth.uid == userId"), [
    true,
    false,
    false,
  ]);
  assert.deepEqual(profileAccess("if true"), [true, true, true]);
  assert.deepEqual(profileAccess("if false"), [false, false, false]);
});

test("the inbox distinguishes a subscription with cleanup from the distractors", () => {
  assert.equal(streamMode("onSnapshot(q, run)"), "leak");
  assert.equal(
    streamMode("onSnapshot(q, run); return () => unsubscribe();"),
    "clean",
  );
  assert.equal(
    streamMode("setInterval(() => onSnapshot(db, run), 1000)"),
    "timer",
  );
  assert.equal(streamMode("getDocs(q)"), "once");
});
