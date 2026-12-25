import test, { beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";
import {
  captureInviteCodeFromLocation,
  clearPendingInviteCode,
  normalizeInviteCode,
  readPendingInviteCode,
  savePendingInviteCode,
} from "./pendingInviteCode.js";

function openPage(href) {
  const saved = new Map();
  globalThis.window = {
    location: { href },
    localStorage: {
      getItem: (key) => saved.get(key) ?? null,
      setItem: (key, value) => saved.set(key, value),
      removeItem: (key) => saved.delete(key),
    },
    history: {
      state: { idx: 2 },
      replaceState(state, _title, url) {
        this.state = state;
        globalThis.window.location.href = url;
      },
    },
  };
}

beforeEach(() => openPage("https://robotsbuildingeducation.com/"));
afterEach(() => delete globalThis.window);

test("normalizes the ways people type or paste a code", () => {
  for (const input of [
    "RBE-7K9D-2M4X",
    " rbe 7k9d 2m4x ",
    "rbe7k9d2m4x",
    "https://robotsbuildingeducation.com/?invite=RBE-7K9D-2M4X&utm=x",
    "Join me: https://robotsbuildingeducation.com/?invite=rbe-7k9d-2m4x",
  ]) {
    assert.equal(normalizeInviteCode(input), "RBE-7K9D-2M4X", input);
  }
  assert.equal(normalizeInviteCode("piy-abcd-2345"), "PIY-ABCD-2345");
});

test("rejects malformed codes", () => {
  for (const input of ["", null, "RBE-7K9D", "ABC-7K9D-2M4X", "RBE-7K9D-2M4XX"]) {
    assert.equal(normalizeInviteCode(input), "", String(input));
  }
});

test("captures the code and strips only the invite parameter", () => {
  openPage("https://robotsbuildingeducation.com/learn?utm=a&invite=rbe-7k9d-2m4x&lang=es#top");
  assert.equal(captureInviteCodeFromLocation(), "RBE-7K9D-2M4X");
  assert.equal(readPendingInviteCode(), "RBE-7K9D-2M4X");
  assert.equal(window.location.href, "https://robotsbuildingeducation.com/learn?utm=a&lang=es#top");
  assert.deepEqual(window.history.state, { idx: 2 });
  clearPendingInviteCode();
  assert.equal(readPendingInviteCode(), "");
});

test("a malformed link is cleaned up without replacing a good pending code", () => {
  openPage("https://robotsbuildingeducation.com/?invite=RBE-7K9D-2M4X");
  captureInviteCodeFromLocation();
  window.location.href = "https://robotsbuildingeducation.com/?invite=nonsense";
  assert.equal(captureInviteCodeFromLocation(), "");
  assert.equal(window.location.href, "https://robotsbuildingeducation.com/");
  assert.equal(readPendingInviteCode(), "RBE-7K9D-2M4X");
});

test("leaves other links alone", () => {
  openPage("https://robotsbuildingeducation.com/?patreon=connected");
  assert.equal(captureInviteCodeFromLocation(), "");
  assert.equal(window.location.href, "https://robotsbuildingeducation.com/?patreon=connected");
});

test("a typed code is remembered like a link's", () => {
  openPage("https://robotsbuildingeducation.com/");
  savePendingInviteCode("rbe 7k9d 2m4x");
  assert.equal(readPendingInviteCode(), "RBE-7K9D-2M4X");
});
