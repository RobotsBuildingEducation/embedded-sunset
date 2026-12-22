import { registerUpdateBlocker } from "../pwa/updateSafety.js";

// Progress saves run behind the lesson, so a slow connection never holds up
// the next question. They go one at a time, in the order they were made: each
// one reads the account before writing to it, and a late save must not put an
// older step back.
let last = Promise.resolve();
let waiting = 0;
let allowUpdates = null;

// Resolves or rejects with the save itself. A failed save doesn't stop the
// ones behind it.
export function saveInOrder(save) {
  if (!waiting) {
    allowUpdates = registerUpdateBlocker("progress-save", { description: "Progress save in progress" });
  }
  waiting += 1;
  const done = () => {
    waiting -= 1;
    if (!waiting) allowUpdates?.();
  };
  const run = last.then(save);
  last = run.then(done, done);
  return run;
}
