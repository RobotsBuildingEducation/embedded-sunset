import test from "node:test";
import assert from "node:assert/strict";
import {
  initial,
  runMission,
  route,
  recordMission,
  readProgress,
  progressKey,
} from "./missions.js";
import { en, es } from "./story.js";

test("each station has two scripts, a broken starting point and an independent replay", () => {
  for (const id of route) {
    assert.deepEqual(Object.keys(en[id]), Object.keys(es[id]));
    const attempt = runMission(id, initial[id]);
    assert.equal(attempt.passed, false);
    assert.ok(attempt.frames.every((f) => f.line > 0 && f.trace));
    assert.deepEqual(runMission(id, initial[id]), attempt);
  }
});

test("the belt starts at zero and stops before a fourth shipment", () => {
  for (const limit of ["1", "2", "3", "4"]) {
    const run = runMission("cargo", { limit });
    assert.equal(run.passed, limit === "3");
    assert.equal(run.frames.at(-1).count, Number(limit));
    assert.match(run.frames.at(-1).trace, /false/);
    assert.equal(run.frames[0].count, 0);
  }
});

test("the gate needs both a counterexample and a working comparison", () => {
  for (let age = 18; age <= 24; age++) {
    assert.equal(runMission("gate", { age, op: ">" }, true).passed, age === 21);
  }
  for (const op of [">", ">=", "===", "<"]) {
    assert.equal(runMission("gate", { op }).passed, op === ">=");
  }
});

test("predictions are checked against the final state without changing previous frames", () => {
  const charge = runMission("charge", { guess: "8" });
  assert.ok(charge.passed);
  assert.deepEqual(
    charge.frames.map((f) => f.count),
    [1, 2, 4, 8, 8],
  );
  const twins = runMission("twins", { guess: "25" });
  assert.ok(twins.passed);
  assert.deepEqual(
    twins.frames.map((f) => f.count),
    [10, 10, 25, 25],
  );
  assert.equal(runMission("twins", { guess: "10" }).passed, false);
});

test("both Flexbox axes matter", () => {
  for (const align of ["flex-start", "center", "flex-end"]) {
    for (const justify of ["flex-start", "center", "flex-end"])
      assert.equal(
        runMission("dock", { align, justify }).passed,
        align === "center" && justify === "center",
      );
  }
});

test("a stale reply cannot pass just because the first race was favorable", () => {
  for (const delay of ["200", "400", "600", "800"]) {
    for (const guard of ["true", "id === latest", "id !== latest"]) {
      const run = runMission("echo", { delay, guard });
      assert.equal(run.passed, guard === "id === latest");
      assert.notEqual(run.frames[1].request, run.frames[4].request);
    }
  }
});

test("the final scan needs both the correct limit and the correct boundary", () => {
  for (const limit of ["1", "2", "3", "4"]) {
    for (const op of [">", ">=", "===", "<"]) {
      const run = runMission("signal", { limit, op });
      assert.equal(run.passed, op === ">=" && limit === "4");
      assert.deepEqual(run.frames[0].lit, []);
      if (run.passed) assert.deepEqual(run.frames.at(-1).lit, [0, 2, 3]);
    }
  }
});

test("saving a mission does not change course keys and duplicate wins are ignored", () => {
  const prior = globalThis.localStorage;
  try {
    const saved = new Map([[progressKey, "invalid"]]);
    globalThis.localStorage = {
      getItem: (key) => saved.get(key),
      setItem: (key, v) => saved.set(key, v),
    };
    assert.deepEqual(readProgress(), []);
    recordMission("dock", []);
    recordMission("gate", []);
    recordMission("dock", []);
    assert.deepEqual(readProgress(), ["gate", "dock"]);
    assert.deepEqual([...saved.keys()], [progressKey]);
    globalThis.localStorage = null;
    assert.deepEqual(recordMission("twins", ["gate"]), ["gate", "twins"]);
  } finally {
    if (prior === undefined) delete globalThis.localStorage;
    else globalThis.localStorage = prior;
  }
});
