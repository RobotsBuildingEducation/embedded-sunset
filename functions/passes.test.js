/* global require */

const test = require("node:test");
const assert = require("node:assert/strict");
const {
  finalizeEvent,
  generateSecretKey,
  getPublicKey,
  nip19,
} = require("nostr-tools");
const { sha256 } = require("./patreon");
const {
  CODE_PATTERN,
  createPassesHandler,
  generateInviteCode,
  getPassesConfig,
  normalizeInviteCode,
} = require("./passes");
const {
  createPassRelayClient,
  mergePassStates,
  passIdentifier,
  readPassEvent,
  signPassEvent,
} = require("./passesNostr");

const DAY_MS = 24 * 60 * 60 * 1000;
const START_MS = Date.UTC(2026, 11, 22, 12);
const issuerSecret = generateSecretKey();
const issuerHex = getPublicKey(issuerSecret);

// Firestore rejects both of these; the fake must too.
function assertStorable(value, insideArray = false) {
  assert.notEqual(value, undefined, "Firestore rejects undefined values");
  if (Array.isArray(value)) {
    assert.equal(insideArray, false, "Firestore rejects nested arrays");
    value.forEach((item) => assertStorable(item, true));
  } else if (value && typeof value === "object" && !(value instanceof Date)) {
    Object.values(value).forEach((item) => assertStorable(item));
  }
}

// In-memory Firestore with optimistic transactions, so races are real races.
class FakeFirestore {
  constructor() {
    this.records = new Map();
    this.versions = new Map();
  }

  write(key, value) {
    assertStorable(value);
    this.records.set(key, value);
    this.versions.set(key, (this.versions.get(key) || 0) + 1);
  }

  collection(name) {
    return {
      doc: (id) => {
        const key = `${name}/${id}`;
        return {
          key,
          get: async () => this.snapshot(key),
          set: async (value) => this.write(key, value),
        };
      },
    };
  }

  snapshot(key) {
    const value = this.records.get(key);
    return {
      exists: value !== undefined,
      data: () => (value === undefined ? undefined : structuredClone(value)),
    };
  }

  async runTransaction(callback) {
    for (let attempt = 0; attempt < 5; attempt += 1) {
      const reads = new Map();
      const writes = [];
      const result = await callback({
        get: async (ref) => {
          assert.equal(writes.length, 0, "Firestore requires reads first");
          reads.set(ref.key, this.versions.get(ref.key) || 0);
          await Promise.resolve();
          return this.snapshot(ref.key);
        },
        set: (ref, value, options) => writes.push(["set", ref.key, value, options]),
        update: (ref, value) => writes.push(["update", ref.key, value]),
        create: (ref, value) => writes.push(["create", ref.key, value]),
      });
      const stale = [...reads].some(
        ([key, version]) => (this.versions.get(key) || 0) !== version,
      );
      if (stale) continue;
      for (const [type, key, value, options] of writes) {
        const current = this.records.get(key);
        if (type === "create") assert.equal(current, undefined, "already exists");
        if (type === "update") assert.notEqual(current, undefined, "missing doc");
        const merge = type === "update" || options?.merge;
        this.write(key, merge ? { ...current, ...value } : value);
      }
      return result;
    }
    throw new Error("transaction contention");
  }
}

class FakeRelays {
  constructor() {
    this.events = new Map();
    this.online = true;
  }

  async fetchEvents({ userHex }) {
    if (!this.online) throw new Error("relays offline");
    const event = this.events.get(passIdentifier(userHex));
    return event ? [event] : [];
  }

  async publish(event) {
    if (!this.online) return 0;
    const identifier = event.tags.find((tag) => tag[0] === "d")[1];
    const current = this.events.get(identifier);
    if (!current || event.created_at > current.created_at) {
      this.events.set(identifier, event);
    }
    return 1;
  }
}

function testEnv(overrides = {}) {
  return {
    PASS_ISSUER_NSEC: nip19.nsecEncode(issuerSecret),
    PASS_HASH_SALT: "test-salt",
    ...overrides,
  };
}

function createApp({
  relays = new FakeRelays(),
  env = {},
  clock = { nowMs: START_MS },
  fetchImpl = async () => {
    throw new Error("no other app in this test");
  },
} = {}) {
  const db = new FakeFirestore();
  const handler = createPassesHandler({
    db,
    getConfig: () => getPassesConfig(testEnv(env)),
    relayClient: relays,
    logger: { warn() {}, error() {} },
    now: () => clock.nowMs,
    fetchImpl,
  });

  async function request(method, endpoint, { body, headers = {}, ip = "1.1.1.1" } = {}) {
    const res = {
      setHeader() {},
      status(code) {
        this.statusCode = code;
        return this;
      },
      send(payload) {
        this.body = JSON.parse(payload);
        return this;
      },
    };
    await handler(
      {
        method,
        url: `/api/passes/${endpoint}`,
        headers: { "x-forwarded-for": ip, ...headers },
        body,
      },
      res,
    );
    return { status: res.statusCode, ...res.body };
  }

  async function signed(user, action, body = {}, options = {}) {
    const challenge = await request("POST", "challenge", {
      body: { npub: user.npub, action: options.challengeAction || action },
      ip: user.ip,
    });
    const signedEvent = finalizeEvent(
      challenge.eventTemplate,
      options.signAs || user.secretKey,
    );
    return request("POST", action, {
      body: {
        challengeId: challenge.challengeId,
        signedEvent,
        deviceHash: user.deviceHash,
        ...body,
      },
      ip: user.ip,
    });
  }

  return { db, relays, clock, request, signed };
}

const RBE_ENV = { PASS_APP_ID: "rbe", PASS_CODE_PREFIX: "RBE", PASS_HASH_SALT: "rbe-salt" };

// Both apps with separate databases, joined by the relays and by the network
// between their backends. `link` can break that network in either direction.
function createPair({ piyaliEnv = {}, rbeEnv = {} } = {}) {
  const relays = new FakeRelays();
  const clock = { nowMs: START_MS };
  const link = { mode: "up", calls: [] };
  const apps = {};
  const fetchImpl = async (url, init) => {
    const { hostname, pathname } = new URL(url);
    const target = hostname === "piyali.app" ? apps.piyali : apps.rbe;
    const body = JSON.parse(init.body);
    link.calls.push({ hostname, body });
    if (link.mode === "down") throw new Error("connection refused");
    // Hosting answers unknown paths with the web page until the app is live.
    if (link.mode === "not-live") return new Response("<!doctype html>");
    const { status, ...payload } = await target.request(
      init.method,
      pathname.split("/").pop(),
      { body, ip: "203.0.113.7" },
    );
    if (link.mode === "reply-lost") throw new Error("socket hang up");
    return Response.json(payload, { status });
  };
  apps.piyali = createApp({ relays, clock, fetchImpl, env: piyaliEnv });
  apps.rbe = createApp({ relays, clock, fetchImpl, env: { ...RBE_ENV, ...rbeEnv } });
  return { ...apps, relays, clock, link };
}

// A friend who used the inviter's code on `home`.
async function inviteFriend(home, inviter, friend = createUser()) {
  const code = availableCode(await home.signed(inviter, "status"));
  await home.signed(friend, "redeem", { code });
  return { friend, code };
}

let userCount = 0;
function createUser(overrides = {}) {
  userCount += 1;
  const secretKey = generateSecretKey();
  const hex = getPublicKey(secretKey);
  return {
    secretKey,
    hex,
    npub: nip19.npubEncode(hex),
    deviceHash: sha256(`device-${userCount}`),
    ip: `10.0.0.${userCount}`,
    ...overrides,
  };
}

const availableCode = (payload) =>
  payload.passes.find((pass) => pass.status === "active").code;

test("a starter claim grants 15 days and mints three codes, once", async () => {
  const app = createApp();
  const user = createUser();
  const first = await app.signed(user, "claim-starter");

  assert.equal(first.status, 200);
  assert.equal(first.freeAccessActive, true);
  assert.equal(first.freeAccessUntilMs, START_MS + 15 * DAY_MS);
  assert.equal(first.passes.length, 3);
  assert.ok(first.passes.every((pass) => CODE_PATTERN.test(pass.code)));
  assert.ok(first.passes.every((pass) => pass.code.startsWith("PIY-")));

  app.clock.nowMs += 3 * DAY_MS;
  const again = await app.signed(user, "claim-starter");
  assert.equal(again.alreadyClaimed, true);
  assert.equal(again.freeAccessUntilMs, first.freeAccessUntilMs);
  assert.deepEqual(
    again.passes.map((pass) => pass.code),
    first.passes.map((pass) => pass.code),
  );
});

test("a subscriber gets codes now and keeps the days for later", async () => {
  const app = createApp();
  const member = createUser();
  const gift = await app.signed(member, "claim-starter", { saveDays: true });
  assert.equal(gift.status, 200);
  assert.deepEqual(
    [gift.savedDays, gift.starterClaimed, gift.freeAccessActive, gift.passes.length],
    [15, false, false, 3],
  );

  const again = await app.signed(member, "claim-starter", { saveDays: true });
  assert.deepEqual([again.alreadyClaimed, again.savedDays], [true, 15]);
  assert.deepEqual(again.passes, gift.passes);

  // A friend's bonus is saved too, instead of running out unused.
  const { friend } = await inviteFriend(app, member);
  await app.signed(friend, "activate");
  const rewarded = await app.signed(member, "status");
  assert.deepEqual(
    [rewarded.savedDays, rewarded.referralCreditsCount, rewarded.freeAccessActive],
    [30, 1, false],
  );

  // Months later the subscription ends: every saved day starts now.
  app.clock.nowMs += 90 * DAY_MS;
  const started = await app.signed(member, "claim-starter");
  assert.equal(started.alreadyClaimed, false);
  assert.equal(started.freeAccessUntilMs, app.clock.nowMs + 30 * DAY_MS);
  assert.deepEqual([started.savedDays, started.starterClaimed], [0, true]);
  assert.deepEqual(
    started.passes.map((pass) => pass.code),
    gift.passes.map((pass) => pass.code),
  );
  const onceMore = await app.signed(member, "claim-starter");
  assert.equal(onceMore.freeAccessUntilMs, started.freeAccessUntilMs);
  assert.equal(
    (await app.signed(member, "claim-starter", { saveDays: true })).savedDays,
    0,
  );
});

test("a subscriber gets one gift across both apps", async () => {
  const pair = createPair();
  const member = createUser();
  await pair.piyali.signed(member, "claim-starter", { saveDays: true });

  const seen = await pair.rbe.request("GET", "status", {
    headers: { "x-pass-npub": member.npub },
  });
  assert.equal(seen.savedDays, 15);
  const second = await pair.rbe.signed(member, "claim-starter", { saveDays: true });
  assert.deepEqual([second.alreadyClaimed, second.passes.length], [true, 0]);

  // The days start wherever they are needed first, without more codes.
  const started = await pair.rbe.signed(member, "claim-starter");
  assert.equal(started.freeAccessUntilMs, START_MS + 15 * DAY_MS);
  assert.equal(started.passes.length, 0);
  const home = await pair.piyali.signed(member, "claim-starter");
  assert.deepEqual(
    [home.alreadyClaimed, home.savedDays, home.freeAccessUntilMs],
    [true, 0, started.freeAccessUntilMs],
  );
});

test("a subscriber's gift does not stack with an invite", async () => {
  const pair = createPair();
  const inviter = createUser();
  const code = availableCode(await pair.piyali.signed(inviter, "claim-starter"));
  const member = createUser();
  await pair.piyali.signed(member, "claim-starter", { saveDays: true });
  for (const app of [pair.piyali, pair.rbe]) {
    assert.equal((await app.signed(member, "redeem", { code })).error, "not_eligible");
  }

  const friend = createUser();
  await pair.piyali.signed(friend, "redeem", { code });
  const gift = await pair.piyali.signed(friend, "claim-starter", { saveDays: true });
  assert.equal(gift.error, "already_redeemed");
});

test("preview never burns a code", async () => {
  const app = createApp();
  const code = availableCode(await app.signed(createUser(), "claim-starter"));
  for (let index = 0; index < 3; index += 1) {
    const preview = await app.request("GET", `preview?code=${code.toLowerCase()}`);
    assert.deepEqual(
      [preview.valid, preview.rewardDays, preview.app],
      [true, 15, "piyali"],
    );
  }
  const redeemed = await app.signed(createUser(), "redeem", { code });
  assert.equal(redeemed.status, 200);
  const after = await app.request("GET", `preview?code=${code}`);
  assert.deepEqual([after.valid, after.reason], [false, "code_used"]);
});

test("the full loop: instant gift, then both unlocks on the friend's first task", async () => {
  const app = createApp();
  const inviter = createUser();
  const friend = createUser();
  const claimed = await app.signed(inviter, "claim-starter");
  const code = availableCode(claimed);

  const gift = await app.signed(friend, "redeem", { code });
  assert.equal(gift.freeAccessUntilMs, START_MS + 15 * DAY_MS);
  assert.equal(gift.accessSource, "invite");
  assert.equal(gift.activationPending, true);
  assert.deepEqual(gift.passes, []);

  // Nothing for the inviter until the friend really uses the app.
  const waiting = await app.signed(inviter, "status");
  assert.equal(waiting.referralCreditsCount, 0);
  assert.equal(waiting.passes.find((pass) => pass.code === code).status, "redeemed");

  const activated = await app.signed(friend, "activate");
  assert.equal(activated.activated, true);
  assert.equal(activated.activationPending, false);
  assert.equal(activated.passes.length, 3);
  assert.equal(activated.freeAccessUntilMs, gift.freeAccessUntilMs);

  const rewarded = await app.signed(inviter, "status");
  assert.equal(rewarded.referralCreditsCount, 1);
  assert.equal(rewarded.freeAccessUntilMs, claimed.freeAccessUntilMs + 15 * DAY_MS);
  assert.equal(rewarded.passes.find((pass) => pass.code === code).status, "credited");

  const twice = await app.signed(friend, "activate");
  assert.equal(twice.activated, false);
  assert.equal((await app.signed(inviter, "status")).referralCreditsCount, 1);
});

test("a bonus after the starter pass expired counts from today", async () => {
  const app = createApp();
  const inviter = createUser();
  const friend = createUser();
  const code = availableCode(await app.signed(inviter, "claim-starter"));
  app.clock.nowMs += 20 * DAY_MS;
  await app.signed(friend, "redeem", { code });
  await app.signed(friend, "activate");
  const status = await app.signed(inviter, "status");
  assert.equal(status.freeAccessUntilMs, app.clock.nowMs + 15 * DAY_MS);
});

test("two people racing for one code: exactly one wins", async () => {
  const app = createApp();
  const code = availableCode(await app.signed(createUser(), "claim-starter"));
  const results = await Promise.all([
    app.signed(createUser(), "redeem", { code }),
    app.signed(createUser(), "redeem", { code }),
  ]);
  assert.deepEqual(results.map((result) => result.status).sort(), [200, 409]);
  assert.equal(results.find((result) => result.status === 409).error, "code_used");
});

test("a repeated redeem by the same friend is a success, not a second pass", async () => {
  const app = createApp();
  const friend = createUser();
  const code = availableCode(await app.signed(createUser(), "claim-starter"));
  const first = await app.signed(friend, "redeem", { code });
  app.clock.nowMs += DAY_MS;
  const retry = await app.signed(friend, "redeem", { code });
  assert.equal(retry.status, 200);
  assert.equal(retry.freeAccessUntilMs, first.freeAccessUntilMs);
});

test("own codes, stacked codes, unknown codes and expired codes are refused", async () => {
  const app = createApp({ env: { PASS_PARTNER_URL: "" } });
  const main = createUser();
  const alt = createUser();
  const mainClaim = await app.signed(main, "claim-starter");
  const altClaim = await app.signed(alt, "claim-starter");
  const altCode = availableCode(altClaim);

  const own = await app.signed(main, "redeem", { code: availableCode(mainClaim) });
  assert.equal(own.error, "own_code");
  // Alt-to-main stacking: a claimed starter closes invites for good.
  const stacked = await app.signed(main, "redeem", { code: altCode });
  assert.equal(stacked.error, "not_eligible");

  const friend = createUser();
  assert.equal((await app.signed(friend, "redeem", { code: "nope" })).error, "invalid_code");
  assert.equal(
    (await app.signed(friend, "redeem", { code: "PIY-2222-2222" })).error,
    "invalid_code",
  );
  assert.equal(
    (await app.signed(friend, "redeem", { code: "RBE-2222-2222" })).error,
    "wrong_app",
  );
  assert.equal((await app.signed(friend, "redeem", { code: altCode })).status, 200);
  const second = await app.signed(friend, "redeem", {
    code: availableCode(mainClaim),
  });
  assert.equal(second.error, "not_eligible");
  assert.equal((await app.signed(friend, "claim-starter")).error, "already_redeemed");

  app.clock.nowMs += 61 * DAY_MS;
  const late = await app.signed(createUser(), "redeem", {
    code: availableCode(mainClaim) || mainClaim.passes[0].code,
  });
  assert.equal(late.error, "code_expired");
});

test("a shared device keeps the friend's pass but earns no bonus", async () => {
  const app = createApp();
  const inviter = createUser();
  const sibling = createUser({ deviceHash: inviter.deviceHash });
  const code = availableCode(await app.signed(inviter, "claim-starter"));
  assert.equal((await app.signed(sibling, "redeem", { code })).status, 200);
  const activated = await app.signed(sibling, "activate");
  assert.equal(activated.freeAccessActive, true);
  assert.equal(activated.passes.length, 3);

  const status = await app.signed(inviter, "status");
  assert.equal(status.referralCreditsCount, 0);
  const pass = status.passes.find((item) => item.code === code);
  assert.deepEqual([pass.status, pass.bonusUnavailable], ["redeemed", true]);
  assert.equal(
    app.db.records.get(`inviteCodes/${code}`).creditBlockedReason,
    "same_device",
  );
});

test("bonuses from one address are limited per day and per month", async () => {
  const app = createApp({ env: { PASS_MAX_ISSUED_CODES: "4", PASS_MAX_REFERRAL_CREDITS: "4" } });
  const inviter = createUser();
  const { passes } = await app.signed(inviter, "claim-starter");
  const reasons = [];
  for (const [index, waitDays] of [0, 0, 2, 2].entries()) {
    app.clock.nowMs += waitDays * DAY_MS;
    const friend = createUser({ ip: "9.9.9.9" });
    await app.signed(friend, "redeem", { code: passes[index].code });
    await app.signed(friend, "activate");
    reasons.push(
      app.db.records.get(`inviteCodes/${passes[index].code}`).creditBlockedReason,
    );
  }
  assert.deepEqual(reasons, [null, "ip_rate_limit", null, "ip_rate_limit"]);
});

test("lifetime bonuses stop at the cap", async () => {
  const app = createApp({ env: { PASS_MAX_ISSUED_CODES: "4" } });
  const inviter = createUser();
  const { passes } = await app.signed(inviter, "claim-starter");
  for (const pass of passes) {
    const friend = createUser();
    await app.signed(friend, "redeem", { code: pass.code });
    await app.signed(friend, "activate");
  }
  const status = await app.signed(inviter, "status");
  assert.equal(status.referralCreditsCount, 3);
  assert.equal(status.freeAccessUntilMs, START_MS + (15 + 45) * DAY_MS);
  assert.equal(
    app.db.records.get(`inviteCodes/${passes[3].code}`).creditBlockedReason,
    "issuer_cap_reached",
  );
});

test("friends finishing at the same moment both credit the inviter", async () => {
  const app = createApp();
  const inviter = createUser();
  const { passes } = await app.signed(inviter, "claim-starter");
  const friends = [createUser(), createUser()];
  for (const [index, friend] of friends.entries()) {
    await app.signed(friend, "redeem", { code: passes[index].code });
  }
  await Promise.all(friends.map((friend) => app.signed(friend, "activate")));
  const status = await app.signed(inviter, "status");
  assert.equal(status.referralCreditsCount, 2);
  assert.equal(status.freeAccessUntilMs, START_MS + (15 + 30) * DAY_MS);
});

test("a signed proof is single-use, action-bound and key-bound", async () => {
  const app = createApp();
  const user = createUser();
  const wrongAction = await app.signed(user, "claim-starter", {}, { challengeAction: "status" });
  assert.deepEqual(
    [wrongAction.status, wrongAction.reason],
    [401, "challenge_action_mismatch"],
  );
  const wrongKey = await app.signed(user, "claim-starter", {}, { signAs: generateSecretKey() });
  assert.deepEqual([wrongKey.status, wrongKey.reason], [401, "public_key_mismatch"]);
  assert.equal((await app.request("POST", "claim-starter", { body: {} })).status, 401);

  const challenge = await app.request("POST", "challenge", {
    body: { npub: user.npub, action: "claim-starter" },
  });
  const body = {
    challengeId: challenge.challengeId,
    signedEvent: finalizeEvent(challenge.eventTemplate, user.secretKey),
  };
  assert.equal((await app.request("POST", "claim-starter", { body })).status, 200);
  const replay = await app.request("POST", "claim-starter", { body });
  assert.deepEqual([replay.status, replay.reason], [401, "challenge_used"]);
});

test("unsigned status unlocks access but never reveals codes", async () => {
  const app = createApp();
  const user = createUser();
  await app.signed(user, "claim-starter");
  const status = await app.request("GET", "status", {
    headers: { "x-pass-npub": user.npub },
  });
  assert.equal(status.freeAccessActive, true);
  assert.equal(status.passes, undefined);
  assert.doesNotMatch(JSON.stringify(status), /PIY-/);
  assert.equal((await app.request("GET", "status")).status, 400);
});

test("passes carry across apps through relays, with no shared database", async () => {
  const relays = new FakeRelays();
  const piyali = createApp({ relays });
  const rbe = createApp({ relays, env: { PASS_APP_ID: "rbe", PASS_CODE_PREFIX: "RBE" } });
  const user = createUser();
  const claimed = await rbe.signed(user, "claim-starter");
  assert.ok(claimed.passes[0].code.startsWith("RBE-"));

  const status = await piyali.request("GET", "status", {
    headers: { "x-pass-npub": user.npub },
  });
  assert.equal(status.freeAccessUntilMs, claimed.freeAccessUntilMs);
  assert.ok(
    readPassEvent(status.signedPassEvent, { issuerHex, userHex: user.hex }),
  );
  // No second starter pass, and no invite on top.
  const second = await piyali.signed(user, "claim-starter");
  assert.deepEqual([second.alreadyClaimed, second.passes.length], [true, 0]);

  // Once seen, the claim holds even if every relay goes away.
  await piyali.signed(user, "status");
  relays.online = false;
  const code = availableCode(await piyali.signed(createUser(), "claim-starter"));
  assert.equal((await piyali.signed(user, "redeem", { code })).error, "not_eligible");
});

test("a relay outage never blocks a grant, and status repairs the relays", async () => {
  const app = createApp();
  const user = createUser();
  app.relays.online = false;
  const claimed = await app.signed(user, "claim-starter");
  assert.equal(claimed.freeAccessActive, true);
  assert.equal(app.relays.events.size, 0);

  app.relays.online = true;
  await app.signed(user, "status");
  const published = app.relays.events.get(passIdentifier(user.hex));
  assert.equal(
    readPassEvent(published, { issuerHex, userHex: user.hex }).expiresAtMs,
    claimed.freeAccessUntilMs,
  );
});

test("pass events reject tampering, other issuers and other users", () => {
  const user = createUser();
  const state = { expiresAtMs: START_MS, starterClaimed: true, source: "starter" };
  const options = { userHex: user.hex, state, app: "piyali", nowMs: START_MS };
  const event = signPassEvent({ ...options, secretKey: issuerSecret });
  const reader = { issuerHex, userHex: user.hex };

  assert.equal(readPassEvent(event, reader).expiresAtMs, START_MS);
  assert.doesNotMatch(JSON.stringify(event), new RegExp(`${user.hex}|npub1`));
  const forged = {
    ...event,
    content: event.content.replace(String(START_MS), String(START_MS * 2)),
  };
  assert.equal(readPassEvent(forged, reader), null);
  assert.equal(
    readPassEvent(signPassEvent({ ...options, secretKey: generateSecretKey() }), reader),
    null,
  );
  assert.equal(readPassEvent(event, { issuerHex, userHex: createUser().hex }), null);
});

test("merging pass states never moves access backwards", () => {
  assert.deepEqual(
    mergePassStates(
      { expiresAtMs: 200, starterClaimed: true, referralCredits: 1, source: "referral" },
      { expiresAtMs: 100, inviteRedeemed: true, referralCredits: 2, source: "invite" },
    ),
    {
      expiresAtMs: 200,
      starterClaimed: true,
      inviteRedeemed: true,
      referralCredits: 2,
      savedDays: 0,
      source: "referral",
    },
  );
});

test("days started on one app are not still saved on the other", () => {
  const saving = { savedDays: 30, referralCredits: 1 };
  assert.equal(mergePassStates({ savedDays: 15 }, saving).savedDays, 30);
  for (const order of [
    [saving, { starterClaimed: true, expiresAtMs: 200 }],
    [{ starterClaimed: true, expiresAtMs: 200 }, saving],
  ]) {
    const { savedDays, expiresAtMs } = mergePassStates(...order);
    assert.deepEqual([savedDays, expiresAtMs], [0, 200]);
  }
});

test("grants in the same second still get increasing event timestamps", async () => {
  const app = createApp();
  const inviter = createUser();
  const { passes, signedPassEvent } = await app.signed(inviter, "claim-starter");
  const friend = createUser();
  await app.signed(friend, "redeem", { code: passes[0].code });
  await app.signed(friend, "activate");
  const status = await app.signed(inviter, "status");
  assert.ok(status.signedPassEvent.created_at > signedPassEvent.created_at);
  assert.equal(
    app.relays.events.get(passIdentifier(inviter.hex)).id,
    status.signedPassEvent.id,
  );
});

test("the relay client survives slow, broken and rejecting relays", async () => {
  const user = createUser();
  const event = signPassEvent({
    secretKey: issuerSecret,
    userHex: user.hex,
    state: { expiresAtMs: START_MS, source: "starter" },
    app: "piyali",
    nowMs: START_MS,
  });
  class FakeSocket {
    constructor(url) {
      this.url = url;
      if (url === "wss://broken") throw new Error("bad url");
      if (url !== "wss://silent") queueMicrotask(() => this.onopen());
    }
    close() {}
    send(frame) {
      const [type, value] = JSON.parse(frame);
      const reply = (...message) =>
        queueMicrotask(() => this.onmessage({ data: JSON.stringify(message) }));
      if (type === "EVENT") {
        reply("OK", value.id, this.url === "wss://good", "blocked: policy");
      } else if (this.url === "wss://good") {
        this.onmessage({ data: "not json" });
        reply("EVENT", value, event);
        reply("EOSE", value);
      } else {
        reply("CLOSED", value, "auth-required");
      }
    }
  }
  const client = createPassRelayClient({
    relays: ["wss://good", "wss://rejects", "wss://broken", "wss://silent"],
    timeoutMs: 30,
    WebSocketImpl: FakeSocket,
  });
  const found = await client.fetchEvents({ issuerHex, userHex: user.hex });
  assert.deepEqual(found.map((item) => item.id), [event.id]);
  assert.equal(await client.publish(event), 1);
});

test("redeem attempts are rate limited by address", async () => {
  const app = createApp();
  const user = createUser();
  let last;
  for (let index = 0; index <= 40; index += 1) {
    last = await app.request("POST", "redeem", { body: {}, ip: user.ip });
  }
  assert.deepEqual([last.status, last.error], [429, "rate_limited"]);
  app.clock.nowMs += 61 * 60 * 1000;
  last = await app.request("POST", "redeem", { body: {}, ip: user.ip });
  assert.equal(last.status, 401);
});

test("the feature stays off without secrets or with a mismatched issuer", async () => {
  for (const env of [
    { PASS_ISSUER_NSEC: "" },
    { PASS_HASH_SALT: "" },
    { PASS_ISSUER_NPUB: createUser().npub },
  ]) {
    const response = await createApp({ env }).request("GET", "preview?code=PIY-2222-2222");
    assert.deepEqual([response.status, response.configured], [503, false]);
  }
});

test("unknown routes and wrong methods are refused", async () => {
  const app = createApp();
  assert.equal((await app.request("GET", "claim-starter")).status, 405);
  assert.equal((await app.request("POST", "anything")).status, 404);
});

test("invite codes normalize messy input and avoid look-alike characters", () => {
  assert.equal(normalizeInviteCode(" piy 7k4m 9x2p "), "PIY-7K4M-9X2P");
  assert.equal(normalizeInviteCode("PIY7K4M9X2P"), "PIY-7K4M-9X2P");
  for (const bad of ["", null, "PIY-7K4M", "PIY-7K4M-9X2P5", "PIY-0OI1-9X2P"]) {
    assert.equal(normalizeInviteCode(bad), "");
  }
  for (let index = 0; index < 200; index += 1) {
    assert.match(generateInviteCode("PIY"), CODE_PATTERN);
  }
});

test("passes from a local emulator never reach public relays", () => {
  const local = getPassesConfig({ FUNCTIONS_EMULATOR: "true" });
  assert.deepEqual(local.relays, []);
  assert.ok(getPassesConfig({}).relays.length > 0);
});

test("a friend invited on one app can finish on the other, in both directions", async () => {
  for (const [homeName, awayName, prefix] of [
    ["piyali", "rbe", "RBE-"],
    ["rbe", "piyali", "PIY-"],
  ]) {
    const pair = createPair();
    const [home, away] = [pair[homeName], pair[awayName]];
    const inviter = createUser();
    const claimed = await home.signed(inviter, "claim-starter");
    const { friend, code } = await inviteFriend(home, inviter);

    // The other app knows an unlock is waiting before the friend finishes.
    const seen = await away.request("GET", "status", {
      headers: { "x-pass-npub": friend.npub },
    });
    assert.equal(seen.activationPending, true);

    const finished = await away.signed(friend, "activate");
    assert.equal(finished.status, 200);
    assert.equal(finished.activated, true);
    assert.equal(finished.activationPending, false);
    assert.equal(finished.passes.length, 3);
    assert.ok(finished.passes.every((pass) => pass.code.startsWith(prefix)));

    const rewarded = await home.signed(inviter, "status");
    assert.equal(rewarded.referralCreditsCount, 1);
    assert.equal(rewarded.freeAccessUntilMs, claimed.freeAccessUntilMs + 15 * DAY_MS);
    assert.equal(rewarded.passes.find((pass) => pass.code === code).status, "credited");
    // The inviter's bonus reaches the other app too.
    assert.equal(
      (await away.signed(inviter, "status")).freeAccessUntilMs,
      rewarded.freeAccessUntilMs,
    );
  }
});

test("finishing on both apps pays once and mints three codes in total", async () => {
  for (const order of [
    ["rbe", "piyali"],
    ["piyali", "rbe"],
    null,
  ]) {
    const pair = createPair();
    const inviter = createUser();
    await pair.piyali.signed(inviter, "claim-starter");
    const { friend } = await inviteFriend(pair.piyali, inviter);

    if (order) {
      for (const name of order) await pair[name].signed(friend, "activate");
    } else {
      await Promise.all([
        pair.piyali.signed(friend, "activate"),
        pair.rbe.signed(friend, "activate"),
      ]);
    }
    const statuses = [
      await pair.piyali.signed(friend, "status"),
      await pair.rbe.signed(friend, "status"),
    ];
    assert.equal(statuses[0].passes.length + statuses[1].passes.length, 3);
    if (order) assert.equal(statuses[order[0] === "piyali" ? 0 : 1].passes.length, 3);
    assert.deepEqual(statuses.map((status) => status.activationPending), [false, false]);
    assert.equal((await pair.piyali.signed(inviter, "status")).referralCreditsCount, 1);
  }
});

test("a lost reply between the apps is repaired by the next try", async () => {
  const pair = createPair();
  const inviter = createUser();
  await pair.piyali.signed(inviter, "claim-starter");
  const { friend } = await inviteFriend(pair.piyali, inviter);

  pair.link.mode = "reply-lost";
  const lost = await pair.rbe.signed(friend, "activate");
  assert.deepEqual([lost.status, lost.error], [503, "partner_unavailable"]);
  assert.equal((await pair.piyali.signed(inviter, "status")).referralCreditsCount, 1);
  assert.equal((await pair.rbe.signed(friend, "status")).activationPending, true);

  // Finishing on Piyali meanwhile must not hand out a second set.
  assert.deepEqual((await pair.piyali.signed(friend, "activate")).passes, []);

  pair.link.mode = "up";
  const retried = await pair.rbe.signed(friend, "activate");
  assert.equal(retried.passes.length, 3);
  assert.equal(retried.activationPending, false);
  assert.equal((await pair.piyali.signed(inviter, "status")).referralCreditsCount, 1);

  // Settled for good: the other app is not asked again.
  const calls = pair.link.calls.length;
  assert.deepEqual(
    (await pair.rbe.signed(friend, "activate")).passes,
    retried.passes,
  );
  assert.equal(pair.link.calls.length, calls);
});

test("an unreachable or not yet live app changes nothing and can be retried", async () => {
  for (const mode of ["down", "not-live"]) {
    const pair = createPair();
    const inviter = createUser();
    await pair.piyali.signed(inviter, "claim-starter");
    const { friend } = await inviteFriend(pair.piyali, inviter);
    pair.link.mode = mode;
    assert.equal((await pair.rbe.signed(friend, "activate")).error, "partner_unavailable");
    const status = await pair.rbe.signed(friend, "status");
    assert.deepEqual([status.freeAccessActive, status.passes], [true, []]);
    // The invite still works where it was used.
    assert.equal((await pair.piyali.signed(friend, "activate")).passes.length, 3);
  }
});

test("friends finishing on the other app are limited by their own address", async () => {
  const pair = createPair();
  const inviter = createUser();
  await pair.piyali.signed(inviter, "claim-starter");
  const codes = [];
  for (const ip of ["7.7.7.1", "7.7.7.2", "7.7.7.2"]) {
    const { friend, code } = await inviteFriend(pair.piyali, inviter, createUser({ ip }));
    await pair.rbe.signed(friend, "activate");
    codes.push(code);
  }
  assert.deepEqual(
    codes.map((code) => pair.piyali.db.records.get(`inviteCodes/${code}`).creditBlockedReason),
    [null, null, "ip_rate_limit"],
  );
  assert.equal((await pair.piyali.signed(inviter, "status")).referralCreditsCount, 2);
});

test("a shared device earns no bonus on the other app either", async () => {
  const pair = createPair();
  const inviter = createUser();
  await pair.piyali.signed(inviter, "claim-starter");
  const { friend, code } = await inviteFriend(
    pair.piyali,
    inviter,
    createUser({ deviceHash: inviter.deviceHash }),
  );
  // Each site has its own storage, so the device looks new over there.
  const elsewhere = { ...friend, deviceHash: sha256("same browser, other site") };
  assert.equal((await pair.rbe.signed(elsewhere, "activate")).passes.length, 3);
  assert.equal(
    pair.piyali.db.records.get(`inviteCodes/${code}`).creditBlockedReason,
    "same_device",
  );
});

test("a friend who already earned codes on the other app gets no second set", async () => {
  const pair = createPair();
  const inviter = createUser();
  await pair.piyali.signed(inviter, "claim-starter");
  const { friend } = await inviteFriend(pair.piyali, inviter);
  // With the relays down, the other app cannot see the invite in time.
  pair.relays.online = false;
  assert.equal((await pair.rbe.signed(friend, "claim-starter")).passes.length, 3);
  pair.relays.online = true;
  await pair.rbe.signed(friend, "status");

  const activated = await pair.piyali.signed(friend, "activate");
  assert.deepEqual([activated.activated, activated.passes], [true, []]);
  assert.equal((await pair.piyali.signed(inviter, "status")).referralCreditsCount, 1);
});

test("only the other app's backend can report an activation", async () => {
  const pair = createPair();
  const inviter = createUser();
  await pair.piyali.signed(inviter, "claim-starter");
  const { friend } = await inviteFriend(pair.piyali, inviter);
  pair.link.mode = "down";
  await pair.rbe.signed(friend, "activate");
  const { body } = pair.link.calls.at(-1);
  const send = (app, changes) =>
    app.request("POST", "partner-activate", { body: { ...body, ...changes } });

  for (const changes of [
    { signature: undefined },
    { signature: "0".repeat(64) },
    { npub: createUser().npub },
    { ip: "8.8.8.8" },
    { sentAtMs: body.sentAtMs + 1 },
    { sentAtMs: "soon" },
  ]) {
    const refused = await send(pair.piyali, changes);
    assert.deepEqual([refused.status, refused.error], [401, "invalid_partner_signature"]);
  }
  // Meant for Piyali, so it is worthless on the other app.
  assert.equal((await send(pair.rbe)).status, 401);
  pair.clock.nowMs += 6 * 60 * 1000;
  assert.equal((await send(pair.piyali)).status, 401);
  assert.equal((await pair.piyali.signed(inviter, "status")).referralCreditsCount, 0);

  pair.clock.nowMs -= 6 * 60 * 1000;
  const accepted = await send(pair.piyali);
  assert.deepEqual([accepted.ok, accepted.activatedOnApp], [true, "rbe"]);
  // The answer carries no codes and nothing about the inviter.
  assert.deepEqual(Object.keys(accepted).sort(), ["activatedOnApp", "ok", "status"]);
});

test("a code from one app works when typed on the other, in both directions", async () => {
  for (const [homeName, awayName, prefix] of [
    ["piyali", "rbe", "RBE-"],
    ["rbe", "piyali", "PIY-"],
  ]) {
    const pair = createPair();
    const [home, away] = [pair[homeName], pair[awayName]];
    const inviter = createUser();
    const friend = createUser();
    const claimed = await home.signed(inviter, "claim-starter");
    const code = availableCode(claimed);

    const preview = await away.request("GET", `preview?code=${code}`);
    assert.deepEqual([preview.valid, preview.rewardDays], [true, 15]);
    assert.equal((await home.request("GET", `preview?code=${code}`)).valid, true);

    const redeemed = await away.signed(friend, "redeem", { code });
    assert.equal(redeemed.status, 200);
    assert.equal(redeemed.freeAccessUntilMs, START_MS + 15 * DAY_MS);
    assert.equal(redeemed.activationPending, true);
    assert.deepEqual(redeemed.passes, []);
    // The same pass opens the inviter's app, and the code is used up there.
    assert.equal(
      (await home.signed(friend, "status")).freeAccessUntilMs,
      redeemed.freeAccessUntilMs,
    );
    const used = await away.request("GET", `preview?code=${code}`);
    assert.deepEqual([used.valid, used.reason], [false, "code_used"]);
    assert.equal(
      (await home.signed(inviter, "status")).passes.find((pass) => pass.code === code)
        .status,
      "redeemed",
    );

    const finished = await away.signed(friend, "activate");
    assert.equal(finished.passes.length, 3);
    assert.ok(finished.passes.every((pass) => pass.code.startsWith(prefix)));
    const rewarded = await home.signed(inviter, "status");
    assert.equal(rewarded.referralCreditsCount, 1);
    assert.equal(rewarded.freeAccessUntilMs, claimed.freeAccessUntilMs + 15 * DAY_MS);
  }
});

test("the other app's refusals reach the friend unchanged", async () => {
  const pair = createPair();
  const inviter = createUser();
  const claimed = await pair.piyali.signed(inviter, "claim-starter");
  const [first, second, third] = claimed.passes.map((pass) => pass.code);
  const redeem = async (user, code) =>
    (await pair.rbe.signed(user, "redeem", { code })).error;

  assert.equal(await redeem(createUser(), "PIY-2222-2222"), "invalid_code");
  assert.equal(await redeem(inviter, first), "own_code");
  const friend = createUser();
  assert.equal(await redeem(friend, first), undefined);
  assert.equal(await redeem(createUser(), first), "code_used");
  assert.equal(await redeem(friend, second), "not_eligible");
  pair.clock.nowMs += 61 * DAY_MS;
  assert.equal(await redeem(createUser(), third), "code_expired");
});

test("one gift per person, even when the relays cannot say so", async () => {
  const pair = createPair();
  const code = availableCode(await pair.piyali.signed(createUser(), "claim-starter"));
  pair.relays.online = false;
  const friend = createUser();
  await pair.rbe.signed(friend, "claim-starter");
  // Only Robots knows about the starter pass, so it has to tell Piyali.
  const refused = await pair.rbe.signed(friend, "redeem", { code });
  assert.deepEqual([refused.status, refused.error], [409, "not_eligible"]);
  assert.equal((await pair.piyali.request("GET", `preview?code=${code}`)).valid, true);
});

test("two people racing for one code from different apps: exactly one wins", async () => {
  const pair = createPair();
  const code = availableCode(await pair.piyali.signed(createUser(), "claim-starter"));
  const answers = await Promise.all([
    pair.piyali.signed(createUser(), "redeem", { code }),
    pair.rbe.signed(createUser(), "redeem", { code }),
  ]);
  assert.deepEqual(answers.map((answer) => answer.status).sort(), [200, 409]);
});

test("a lost reply about a code is repaired by the next try", async () => {
  const pair = createPair();
  const code = availableCode(await pair.piyali.signed(createUser(), "claim-starter"));
  const friend = createUser();
  pair.link.mode = "reply-lost";
  const lost = await pair.rbe.signed(friend, "redeem", { code });
  assert.deepEqual([lost.status, lost.error], [503, "partner_unavailable"]);

  pair.link.mode = "up";
  const retried = await pair.rbe.signed(friend, "redeem", { code });
  assert.deepEqual([retried.status, retried.freeAccessActive], [200, true]);
  pair.clock.nowMs += DAY_MS;
  const again = await pair.rbe.signed(friend, "redeem", { code });
  assert.equal(again.freeAccessUntilMs, retried.freeAccessUntilMs);
});

test("an unreachable app leaves the code unused and asks for another try", async () => {
  for (const mode of ["down", "not-live"]) {
    const pair = createPair();
    const code = availableCode(await pair.piyali.signed(createUser(), "claim-starter"));
    const friend = createUser();
    pair.link.mode = mode;
    const preview = await pair.rbe.request("GET", `preview?code=${code}`);
    assert.deepEqual([preview.status, preview.error], [503, "partner_unavailable"]);
    const redeemed = await pair.rbe.signed(friend, "redeem", { code });
    assert.deepEqual([redeemed.status, redeemed.error], [503, "partner_unavailable"]);
    pair.link.mode = "up";
    assert.equal((await pair.rbe.signed(friend, "redeem", { code })).status, 200);
  }
});

test("only the other app's backend can use or look up a code for a friend", async () => {
  const pair = createPair();
  const claimed = await pair.piyali.signed(createUser(), "claim-starter");
  const [code, other] = claimed.passes.map((pass) => pass.code);
  pair.link.mode = "down";
  await pair.rbe.signed(createUser(), "redeem", { code });
  const { body } = pair.link.calls.at(-1);
  const send = (endpoint, changes) =>
    pair.piyali.request("POST", endpoint, { body: { ...body, ...changes } });

  for (const [endpoint, changes] of [
    ["partner-redeem", { signature: undefined }],
    ["partner-redeem", { code: other }],
    ["partner-redeem", { eligible: false }],
    ["partner-redeem", { npub: createUser().npub }],
    // A signature answers one question only.
    ["partner-activate", {}],
    ["partner-preview", {}],
  ]) {
    assert.equal((await send(endpoint, changes)).status, 401, endpoint);
  }
  const accepted = await send("partner-redeem");
  // Nothing about the inviter leaves their app.
  assert.deepEqual(Object.keys(accepted).sort(), ["ok", "signedPassEvent", "status"]);
});

test("without the other app's address, invites stay on their own app", async () => {
  const pair = createPair({ rbeEnv: { PASS_PARTNER_URL: "" } });
  const inviter = createUser();
  await pair.piyali.signed(inviter, "claim-starter");
  const { friend } = await inviteFriend(pair.piyali, inviter);
  assert.equal((await pair.rbe.signed(friend, "status")).activationPending, false);
  assert.equal((await pair.rbe.signed(friend, "activate")).activated, false);
  const code = availableCode(await pair.piyali.signed(inviter, "status"));
  assert.equal((await pair.rbe.request("GET", `preview?code=${code}`)).reason, "wrong_app");
  assert.equal(
    (await pair.rbe.signed(createUser(), "redeem", { code })).error,
    "wrong_app",
  );
  assert.equal(pair.link.calls.length, 0);
});

test("a local emulator never reports to the live app", () => {
  assert.equal(getPassesConfig({ FUNCTIONS_EMULATOR: "true" }).partnerUrl, "");
  assert.equal(getPassesConfig({}).partnerUrl, "https://robotsbuildingeducation.com/api/passes");
  assert.equal(getPassesConfig(RBE_ENV).partnerUrl, "https://piyali.app/api/passes");
  assert.equal(
    getPassesConfig({ PASS_PARTNER_URL: "http://127.0.0.1:1/api/passes/" }).partnerUrl,
    "http://127.0.0.1:1/api/passes",
  );
});
