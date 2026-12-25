import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { generateSecretKey, getPublicKey, nip19 } from "nostr-tools";
import {
  cachePassEvent,
  fetchPassFromRelays,
  readCachedPass,
  verifyPassEvent,
} from "./nostrPassReader.js";

// Signed by the real backend code, so both sides must agree on the format.
const { signPassEvent } = createRequire(import.meta.url)(
  "../../functions/passesNostr.js",
);

const issuer = generateSecretKey();
const issuerNpub = nip19.npubEncode(getPublicKey(issuer));
const userHex = getPublicKey(generateSecretKey());
const npub = nip19.npubEncode(userHex);
const otherNpub = nip19.npubEncode(getPublicKey(generateSecretKey()));
const UNTIL = 1_900_000_000_000;

const sign = (state = {}, secret = issuer) =>
  JSON.parse(
    JSON.stringify(
      signPassEvent({
        secretKey: secret,
        app: "piyali",
        userHex,
        state: {
          expiresAtMs: UNTIL,
          starterClaimed: true,
          inviteRedeemed: false,
          referralCredits: 1,
          source: "starter",
          ...state,
        },
        nowMs: 1_800_000_000_000,
      }),
    ),
  );

test("reads a pass signed by the backend", async () => {
  const event = sign();
  const pass = await verifyPassEvent(event, { npub, issuerNpub });
  assert.equal(pass.freeAccessUntilMs, UNTIL);
  assert.equal(pass.starterClaimed, true);
  assert.equal(pass.referralCreditsCount, 1);
  assert.equal(pass.signedPassEvent, event);
});

test("rejects passes that are forged, edited or for someone else", async () => {
  const event = sign();
  const content = JSON.stringify({
    ...JSON.parse(event.content),
    expiresAtMs: UNTIL * 2,
  });
  const cases = {
    "wrong issuer": [sign({}, generateSecretKey()), npub],
    "edited content": [{ ...event, content }, npub],
    "another account": [event, otherNpub],
    "no event": [null, npub],
  };
  for (const [name, [candidate, account]] of Object.entries(cases)) {
    assert.equal(
      await verifyPassEvent(candidate, { npub: account, issuerNpub }),
      null,
      name,
    );
  }
  assert.equal(await verifyPassEvent(event, { npub, issuerNpub: "" }), null);
});

test("uses the longest valid pass the relays return", async () => {
  let filter;
  const pass = await fetchPassFromRelays(npub, {
    issuerNpub,
    query: async (value) => {
      filter = value;
      return [
        sign({ expiresAtMs: UNTIL - 5 }),
        sign({}),
        sign({ expiresAtMs: UNTIL * 2 }, generateSecretKey()),
      ];
    },
  });
  assert.equal(pass.freeAccessUntilMs, UNTIL);
  assert.deepEqual(filter.kinds, [30078]);
  assert.ok(!JSON.stringify(filter["#d"]).includes(userHex));
});

test("a relay failure is quiet", async () => {
  const pass = await fetchPassFromRelays(npub, {
    issuerNpub,
    query: async () => {
      throw new Error("offline");
    },
  });
  assert.equal(pass, null);
});

test("the cached copy is verified again when it is read", async () => {
  const saved = new Map();
  globalThis.window = {
    localStorage: {
      getItem: (key) => saved.get(key) ?? null,
      setItem: (key, value) => saved.set(key, value),
    },
  };
  try {
    cachePassEvent(npub, sign());
    assert.equal(
      (await readCachedPass(npub, { issuerNpub })).freeAccessUntilMs,
      UNTIL,
    );
    cachePassEvent(npub, { ...sign(), content: "{}" });
    assert.equal(await readCachedPass(npub, { issuerNpub }), null);
  } finally {
    delete globalThis.window;
  }
});
