import test, { beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";
import { generateSecretKey, getPublicKey, nip19, verifyEvent } from "nostr-tools";
import {
  checkInviteCode,
  claimStarterPass,
  getPassStatus,
  redeemInviteCode,
} from "./invitePassesApi.js";

const secret = generateSecretKey();
const npub = nip19.npubEncode(getPublicKey(secret));
const realFetch = globalThis.fetch;
let calls;
let replies;

beforeEach(() => {
  calls = [];
  const saved = new Map([["local_nsec", nip19.nsecEncode(secret)]]);
  globalThis.window = {
    localStorage: {
      getItem: (key) => saved.get(key) ?? null,
      setItem: (key, value) => saved.set(key, value),
    },
  };
  globalThis.fetch = async (url, init = {}) => {
    calls.push({ url, init, body: init.body ? JSON.parse(init.body) : null });
    const [status, payload] = replies.shift();
    return {
      ok: status < 400,
      status,
      json: async () => payload,
    };
  };
});
afterEach(() => {
  delete globalThis.window;
  globalThis.fetch = realFetch;
});

const challenge = {
  challengeId: "c1",
  eventTemplate: {
    kind: 27235,
    created_at: 1_800_000_000,
    tags: [],
    content: "",
  },
};

test("redeeming signs a one-time challenge and sends a hashed device id", async () => {
  replies = [
    [200, challenge],
    [200, { ok: true }],
  ];
  assert.deepEqual(await redeemInviteCode(npub, "RBE-7K9D-2M4X"), { ok: true });
  assert.deepEqual(calls[0].body, { npub, action: "redeem" });
  const { body, url } = calls[1];
  assert.equal(url, "/api/passes/redeem");
  assert.equal(body.challengeId, "c1");
  assert.equal(body.code, "RBE-7K9D-2M4X");
  assert.match(body.deviceHash, /^[0-9a-f]{64}$/);
  assert.equal(verifyEvent(body.signedEvent), true);
  assert.ok(!JSON.stringify(calls).includes("nsec1"));
});

test("server errors keep their code", async () => {
  replies = [
    [200, challenge],
    [409, { ok: false, error: "code_used" }],
  ];
  await assert.rejects(redeemInviteCode(npub, "RBE-7K9D-2M4X"), {
    code: "code_used",
    status: 409,
  });
});

test("network trouble and non-JSON answers are reported as network", async () => {
  replies = [[404, null]];
  await assert.rejects(getPassStatus(npub), { code: "network" });
  globalThis.fetch = async () => {
    throw new Error("offline");
  };
  await assert.rejects(redeemInviteCode(npub, "RBE-7K9D-2M4X"), {
    code: "network",
  });
});

test("a missing signer is its own error", async () => {
  replies = [[200, challenge]];
  window.localStorage.setItem("local_nsec", "");
  await assert.rejects(claimStarterPass(npub), { code: "signer_unavailable" });
});

test("a code is checked without using it up", async () => {
  replies = [
    [200, { valid: true }],
    [200, { valid: false, reason: "code_used" }],
  ];
  await checkInviteCode("RBE-7K9D-2M4X");
  assert.equal(calls.length, 1);
  assert.match(calls[0].url, /\/preview\?code=RBE-7K9D-2M4X$/);
  assert.equal(calls[0].body, null);
  await assert.rejects(checkInviteCode("RBE-7K9D-2M4X"), { code: "code_used" });
});
