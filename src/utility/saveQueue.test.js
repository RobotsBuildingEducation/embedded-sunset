import test from "node:test";
import assert from "node:assert/strict";
import { saveInOrder } from "./saveQueue.js";
import { isUpdateSafe } from "../pwa/updateSafety.js";

const later = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

test("saves run one at a time, in order, however long each takes", async () => {
  const log = [];
  const save = (name, ms) =>
    saveInOrder(async () => {
      log.push(name + " starts");
      await later(ms);
      log.push(name + " ends");
      return name;
    });
  const results = await Promise.all([save("first", 30), save("second", 1), save("third", 5)]);
  assert.deepEqual(results, ["first", "second", "third"]);
  assert.deepEqual(log, ["first starts", "first ends", "second starts", "second ends", "third starts", "third ends"]);
});

test("a failed save is reported and the next one still runs", async () => {
  const failed = saveInOrder(async () => {
    throw new Error("offline");
  });
  const next = saveInOrder(async () => "saved");
  await assert.rejects(failed, /offline/);
  assert.equal(await next, "saved");
});

test("an app update waits for every pending save", async () => {
  assert.ok(isUpdateSafe());
  const saves = [saveInOrder(() => later(5)), saveInOrder(() => later(5))];
  assert.equal(isUpdateSafe(), false);
  await saves[0];
  assert.equal(isUpdateSafe(), false, "one is still waiting");
  await saves[1];
  await later(0);
  assert.ok(isUpdateSafe());
});
