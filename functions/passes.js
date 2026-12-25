/* global require, module, process, Buffer */

// Guest Passes and referral rewards. All pass state lives in server-only root
// collections; the browser proves who it is with a signed Nostr challenge.
// See INVITE_INCENTIVES_PLAN.md.

const crypto = require("node:crypto");
const { decodeNpub, sha256, verifyNostrAuthEvent } = require("./patreon");
const {
  DEFAULT_RELAYS,
  createPassRelayClient,
  decodeIssuerSecret,
  getPublicKey,
  mergePassStates,
  readPassEvent,
  samePassState,
  signPassEvent,
} = require("./passesNostr");

const CHALLENGE_COLLECTION = "passProofChallenges";
const GRANT_COLLECTION = "accessGrants";
const CODE_COLLECTION = "inviteCodes";
const RATE_LIMIT_COLLECTION = "passRateLimits";

const NOSTR_AUTH_EVENT_KIND = 27235;
const CHALLENGE_DURATION_MS = 5 * 60 * 1000;
const HOUR_MS = 60 * 60 * 1000;
const DAY_MS = 24 * HOUR_MS;
const PASS_ACTIONS = new Set(["status", "claim-starter", "redeem", "activate"]);

// No 0/O, 1/I/L or other look-alikes: people read these codes out loud.
const CODE_ALPHABET = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";
const CODE_PATTERN = /^([A-Z]{3})-([2-9A-HJKMNP-Z]{4})-([2-9A-HJKMNP-Z]{4})$/;

// Generous enough for a classroom behind one address.
const HOURLY_LIMITS = { challenge: 300, preview: 200, redeem: 40 };
const CREDITS_PER_IP_DAY = 1;
const CREDITS_PER_IP_MONTH = 2;

// The two apps that share passes. A code from one can be used and finished on
// the other, so each needs to reach the other's backend.
const PARTNERS = {
  piyali: {
    appId: "rbe",
    codePrefix: "RBE",
    url: "https://robotsbuildingeducation.com/api/passes",
  },
  rbe: {
    appId: "piyali",
    codePrefix: "PIY",
    url: "https://piyali.app/api/passes",
  },
};
// Answers about a code that the learner should hear as they are.
const PARTNER_REFUSALS = new Set([
  "invalid_code",
  "code_used",
  "code_expired",
  "own_code",
  "not_eligible",
]);
const PARTNER_TIMEOUT_MS = 12 * 1000;
const PARTNER_REQUEST_MAX_AGE_MS = 5 * 60 * 1000;

function wholeNumber(value, fallback) {
  const parsed = Math.floor(Number(value));
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

function getPassesConfig(env = process.env) {
  const issuerSecret = decodeIssuerSecret(env.PASS_ISSUER_NSEC);
  const issuerHex = issuerSecret ? getPublicKey(issuerSecret) : "";
  const expectedIssuer = String(env.PASS_ISSUER_NPUB || "").trim();
  const relays = String(env.PASS_RELAYS || "")
    .split(",")
    .map((relay) => relay.trim())
    .filter(Boolean);
  const hashSalt = String(env.PASS_HASH_SALT || "").trim();
  const isEmulator = env.FUNCTIONS_EMULATOR === "true";
  const appId = String(env.PASS_APP_ID || "piyali").trim();
  const partner = PARTNERS[appId];

  return {
    appId,
    partnerAppId: partner?.appId || "",
    partnerCodePrefix: partner?.codePrefix || "",
    // An emulator must never report test activations to the live app.
    partnerUrl: String(
      env.PASS_PARTNER_URL ?? (isEmulator ? "" : partner?.url || ""),
    )
      .trim()
      .replace(/\/+$/, ""),
    codePrefix: String(env.PASS_CODE_PREFIX || "PIY").trim().toUpperCase(),
    issuerSecret,
    issuerHex,
    hashSalt,
    starterDays: wholeNumber(env.PASS_STARTER_DAYS, 15),
    inviteDays: wholeNumber(env.PASS_INVITE_DAYS, 15),
    referralBonusDays: wholeNumber(env.PASS_REFERRAL_BONUS_DAYS, 15),
    maxIssuedCodes: wholeNumber(env.PASS_MAX_ISSUED_CODES, 3),
    maxReferralCredits: wholeNumber(env.PASS_MAX_REFERRAL_CREDITS, 3),
    codeTtlDays: wholeNumber(env.PASS_CODE_TTL_DAYS, 60),
    // Passes from a local emulator are test data: keep them off public relays.
    relays: relays.length || isEmulator ? relays : DEFAULT_RELAYS,
    configured: Boolean(
      issuerSecret &&
        hashSalt &&
        // A mismatched pair would sign passes no app accepts.
        (!expectedIssuer || decodeNpub(expectedIssuer) === issuerHex),
    ),
  };
}

function passError(code, status = 400, extra = {}) {
  const error = new Error(code);
  error.passCode = code;
  error.status = status;
  error.extra = extra;
  return error;
}

function normalizeInviteCode(value) {
  const compact = String(value || "")
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "");
  const code = `${compact.slice(0, 3)}-${compact.slice(3, 7)}-${compact.slice(7)}`;
  return CODE_PATTERN.test(code) ? code : "";
}

const isOwnCode = (config, code) => code.startsWith(`${config.codePrefix}-`);
const isPartnerCode = (config, code) =>
  Boolean(config.partnerUrl) && code.startsWith(`${config.partnerCodePrefix}-`);

function generateInviteCode(prefix, randomInt = crypto.randomInt) {
  const block = () =>
    Array.from(
      { length: 4 },
      () => CODE_ALPHABET[randomInt(CODE_ALPHABET.length)],
    ).join("");
  return `${prefix}-${block()}-${block()}`;
}

function buildPassAuthEvent({ action, challengeId, challenge, expiresAtMs, nowMs }) {
  return {
    kind: NOSTR_AUTH_EVENT_KIND,
    created_at: Math.floor(nowMs / 1000),
    tags: [
      ["action", action],
      ["challenge", challengeId],
      ["expires", new Date(expiresAtMs).toISOString()],
    ],
    content: `Authorize access pass ${action}: ${challenge}`,
  };
}

function parseStoredEvent(json) {
  try {
    return json ? JSON.parse(json) : null;
  } catch {
    return null;
  }
}

// The flags include claims made on the other app, copied in from its signed
// pass, so a later relay outage cannot reopen them.
function grantPassState(grant = {}) {
  return {
    expiresAtMs: grant.freeAccessUntilMs,
    starterClaimed: Boolean(grant.starterClaimedAtMs || grant.starterClaimed),
    inviteRedeemed: Boolean(grant.redeemedInviteCode || grant.inviteRedeemed),
    referralCredits: grant.referralCreditsCount,
    savedDays: grant.savedDays,
    source: grant.accessSource,
  };
}

// An invite used on the other app reaches this one as a flag without a code.
function isActivationPending(config, grant, state) {
  if (grant.referralActivatedAtMs) return false;
  return Boolean(
    grant.redeemedInviteCode || (state.inviteRedeemed && config.partnerUrl),
  );
}

// Three Guest Passes per person, whichever app they came from.
const alreadyHasCodes = (grant, state) =>
  Boolean(grant.passesMinted || state.starterClaimed || state.savedDays);

// A friend's code is for accounts that never had free days of their own.
const canUseInvite = (state) =>
  !state.starterClaimed && !state.inviteRedeemed && !state.savedDays;

// Both backends hold the same issuer key, so only they can sign this. It names
// the question, the receiver and the time, so it cannot be reused elsewhere or
// much later.
function partnerSignature(
  config,
  endpoint,
  { from, to, npub, ip, code, eligible, sentAtMs },
) {
  const key = crypto
    .createHmac("sha256", Buffer.from(config.issuerSecret))
    .update("pass-partner-v1")
    .digest();
  return crypto
    .createHmac("sha256", key)
    .update(
      JSON.stringify([endpoint, from, to, npub, ip, code, eligible, sentAtMs]),
    )
    .digest("hex");
}

function isPartnerRequest(config, endpoint, body, nowMs) {
  const { sentAtMs, signature } = body || {};
  if (!config.partnerAppId || typeof signature !== "string") return false;
  if (!(Math.abs(nowMs - Number(sentAtMs)) <= PARTNER_REQUEST_MAX_AGE_MS)) {
    return false;
  }
  const expected = Buffer.from(
    partnerSignature(config, endpoint, {
      ...body,
      from: config.partnerAppId,
      to: config.appId,
    }),
  );
  const received = Buffer.from(signature);
  return (
    received.length === expected.length &&
    crypto.timingSafeEqual(received, expected)
  );
}

function codeStatus(record, nowMs) {
  if (record.status === "active" && Number(record.expiresAtMs || 0) <= nowMs) {
    return "expired";
  }
  return record.status;
}

function publicCode(record, nowMs) {
  return {
    code: record.code,
    status: codeStatus(record, nowMs),
    expiresAtMs: record.expiresAtMs || null,
    redeemedAtMs: record.redeemedAtMs || null,
    creditedAtMs: record.creditedAtMs || null,
    // The friend finished, but this pass earned no bonus (see the audit reason).
    bonusUnavailable: Boolean(record.creditBlockedReason),
  };
}

function sendJson(res, status, payload) {
  res.setHeader("Cache-Control", "no-store, max-age=0");
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  return res.status(status).send(JSON.stringify(payload));
}

function requestUrl(req) {
  try {
    return new URL(req.originalUrl || req.url || "/", "http://localhost");
  } catch {
    return new URL("http://localhost/");
  }
}

function createPassesHandler({
  db,
  getConfig,
  logger,
  relayClient = null,
  now = () => Date.now(),
  randomInt = crypto.randomInt,
  fetchImpl = (...args) => fetch(...args),
}) {
  const log = logger || console;
  let cachedRelayClient = relayClient;

  function relaysFor(config) {
    if (!cachedRelayClient) {
      cachedRelayClient = createPassRelayClient({ relays: config.relays });
    }
    return cachedRelayClient;
  }

  const saltedHash = (config, kind, value) =>
    crypto
      .createHmac("sha256", config.hashSalt)
      .update(`${kind}:${value}`)
      .digest("hex");

  function requestIp(req) {
    const forwarded = String(req.headers?.["x-forwarded-for"] || "")
      .split(",")[0]
      .trim();
    return forwarded || req.ip || "unknown";
  }

  const requestIpHash = (req, config) =>
    saltedHash(config, "ip", requestIp(req));

  function requestDeviceHash(req, config) {
    const value = String(req.body?.deviceHash || "").trim().toLowerCase();
    return /^[0-9a-f]{64}$/.test(value)
      ? saltedHash(config, "device", value)
      : "";
  }

  const grantRef = (npub) => db.collection(GRANT_COLLECTION).doc(sha256(npub));
  const codeRef = (code) => db.collection(CODE_COLLECTION).doc(code);

  async function enforceHourlyLimit(kind, ipHash) {
    const nowMs = now();
    const ref = db
      .collection(RATE_LIMIT_COLLECTION)
      .doc(sha256(`${kind}:${ipHash}`));
    await db.runTransaction(async (transaction) => {
      const snapshot = await transaction.get(ref);
      const record = snapshot.exists ? snapshot.data() : {};
      const fresh = nowMs - Number(record.windowStartMs || 0) < HOUR_MS;
      const count = fresh ? Number(record.count || 0) : 0;
      if (count >= HOURLY_LIMITS[kind]) throw passError("rate_limited", 429);
      const windowStartMs = fresh ? record.windowStartMs : nowMs;
      transaction.set(ref, {
        windowStartMs,
        count: count + 1,
        expiresAt: new Date(windowStartMs + HOUR_MS),
      });
    });
  }

  // Relays are best-effort: an outage must never block a grant or a login.
  async function fetchRelayPass(config, userHex) {
    try {
      const events = await relaysFor(config).fetchEvents({
        issuerHex: config.issuerHex,
        userHex,
      });
      const valid = events
        .map((event) => ({
          event,
          state: readPassEvent(event, { issuerHex: config.issuerHex, userHex }),
        }))
        .filter((entry) => entry.state)
        .sort((left, right) => right.event.created_at - left.event.created_at);
      return {
        event: valid[0]?.event || null,
        state: mergePassStates(...valid.map((entry) => entry.state)),
      };
    } catch (error) {
      log.warn("Unable to read access pass from relays", {
        message: error?.message || String(error),
      });
      return { event: null, state: mergePassStates() };
    }
  }

  async function publishPass(config, event) {
    if (!event) return;
    try {
      const accepted = await relaysFor(config).publish(event);
      if (!accepted) log.warn("No relay accepted the access pass", { id: event.id });
    } catch (error) {
      log.warn("Unable to publish access pass", {
        message: error?.message || String(error),
      });
    }
  }

  // Signs inside the transaction so the stored event always matches the grant
  // it was saved with. Firestore has no nested arrays, so the event is JSON.
  function signedGrantFields({ config, grant, relayPass, userHex, state, nowMs }) {
    const previous = parseStoredEvent(grant.lastSignedPassEventJson);
    const event = signPassEvent({
      secretKey: config.issuerSecret,
      userHex,
      state,
      app: config.appId,
      nowMs,
      previousCreatedAt: Math.max(
        Number(previous?.created_at || 0),
        Number(relayPass?.event?.created_at || 0),
      ),
    });
    return {
      event,
      fields: {
        pubkeyHex: userHex,
        starterClaimed: state.starterClaimed,
        inviteRedeemed: state.inviteRedeemed,
        referralCreditsCount: state.referralCredits,
        savedDays: state.savedDays,
        freeAccessUntilMs: state.expiresAtMs,
        accessSource: state.source,
        lastSignedPassEventJson: JSON.stringify(event),
        updatedAtMs: nowMs,
      },
    };
  }

  function mintCodes(transaction, { config, npub, deviceHash, ipHash, nowMs }) {
    const codes = new Set();
    while (codes.size < config.maxIssuedCodes) {
      codes.add(generateInviteCode(config.codePrefix, randomInt));
    }
    const expiresAtMs = nowMs + config.codeTtlDays * DAY_MS;
    return [...codes].map((code) => {
      const record = {
        code,
        app: config.appId,
        issuerNpub: npub,
        issuerNpubHash: sha256(npub),
        issuerDeviceHash: deviceHash,
        issuerIpHash: ipHash,
        status: "active",
        createdAtMs: nowMs,
        expiresAtMs,
        creditedAtMs: null,
        creditBlockedReason: null,
      };
      // create() fails on a collision instead of overwriting someone's code.
      transaction.create(codeRef(code), record);
      return record;
    });
  }

  const mintedFields = (codes) =>
    codes
      ? { passesMinted: true, passCodes: codes.map((record) => record.code) }
      : {};

  function passPayload({ config, grant, state, event, codes, nowMs }) {
    return {
      ok: true,
      configured: true,
      serverNowMs: nowMs,
      freeAccessActive: state.expiresAtMs > nowMs,
      freeAccessUntilMs: state.expiresAtMs,
      accessSource: state.source,
      starterClaimed: state.starterClaimed,
      inviteRedeemed: state.inviteRedeemed,
      activationPending: isActivationPending(config, grant, state),
      referralCreditsCount: state.referralCredits,
      savedDays: state.savedDays,
      maxReferralCredits: config.maxReferralCredits,
      starterDays: config.starterDays,
      inviteDays: config.inviteDays,
      referralBonusDays: config.referralBonusDays,
      guestPasses: config.maxIssuedCodes,
      ...(codes ? { passes: codes.map((code) => publicCode(code, nowMs)) } : {}),
      signedPassEvent: event || null,
    };
  }

  async function readCodes(grant) {
    const snapshots = await Promise.all(
      (grant.passCodes || []).map((code) => codeRef(code).get()),
    );
    return snapshots
      .filter((snapshot) => snapshot.exists)
      .map((snapshot) => snapshot.data());
  }

  async function issueChallenge(req, res, config) {
    const npub = String(req.body?.npub || "").trim();
    const action = String(req.body?.action || "").trim();
    const hexPubkey = decodeNpub(npub);
    if (!hexPubkey || !PASS_ACTIONS.has(action)) {
      throw passError("invalid_request");
    }
    await enforceHourlyLimit("challenge", requestIpHash(req, config));

    const nowMs = now();
    const challengeId = crypto.randomBytes(24).toString("base64url");
    const expiresAtMs = nowMs + CHALLENGE_DURATION_MS;
    const eventTemplate = buildPassAuthEvent({
      action,
      challengeId,
      challenge: crypto.randomBytes(32).toString("base64url"),
      expiresAtMs,
      nowMs,
    });
    await db.collection(CHALLENGE_COLLECTION).doc(sha256(challengeId)).set({
      npub,
      hexPubkey,
      action,
      eventTemplateJson: JSON.stringify(eventTemplate),
      createdAtMs: nowMs,
      expiresAtMs,
      expiresAt: new Date(expiresAtMs),
      usedAtMs: null,
    });
    return sendJson(res, 200, { challengeId, eventTemplate });
  }

  async function authenticate(req, action) {
    const challengeId = String(req.body?.challengeId || "");
    if (!challengeId) throw passError("invalid_nostr_proof", 401);
    const ref = db.collection(CHALLENGE_COLLECTION).doc(sha256(challengeId));
    return db.runTransaction(async (transaction) => {
      const snapshot = await transaction.get(ref);
      const nowMs = now();
      const verification = verifyNostrAuthEvent(
        snapshot.exists ? snapshot.data() : null,
        req.body?.signedEvent,
        action,
        nowMs,
      );
      if (!verification.valid) {
        throw passError("invalid_nostr_proof", 401, {
          reason: verification.reason,
        });
      }
      transaction.update(ref, { usedAtMs: nowMs });
      return { npub: verification.npub, userHex: verification.hexPubkey };
    });
  }

  // Asks the other app's backend, whose refusals about a code are passed on.
  // Any other trouble leaves nothing settled here, so trying again is safe.
  async function askPartner(config, endpoint, question) {
    const request = {
      ...question,
      from: config.appId,
      to: config.partnerAppId,
      sentAtMs: now(),
    };
    let payload = null;
    try {
      const response = await fetchImpl(`${config.partnerUrl}/${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...request,
          signature: partnerSignature(config, endpoint, request),
        }),
        signal: AbortSignal.timeout(PARTNER_TIMEOUT_MS),
      });
      payload = await response.json();
      if (!response.ok) {
        if (PARTNER_REFUSALS.has(payload?.error)) {
          throw passError(payload.error, response.status);
        }
        log.warn("The other app refused a request", {
          endpoint,
          status: response.status,
        });
      }
    } catch (error) {
      if (error?.passCode) throw error;
      log.warn("Unable to reach the other app", {
        endpoint,
        message: error?.message || String(error),
      });
    }
    if (payload?.ok !== true) throw passError("partner_unavailable", 503);
    return payload;
  }

  function requirePartner(req, config, endpoint) {
    if (!isPartnerRequest(config, endpoint, req.body, now())) {
      throw passError("invalid_partner_signature", 401);
    }
    return req.body;
  }

  // Why a code made by this app cannot be used, or null when it can.
  async function codeProblem(config, code) {
    if (!code || !isOwnCode(config, code)) return "invalid_code";
    const snapshot = await codeRef(code).get();
    if (!snapshot.exists) return "invalid_code";
    const status = codeStatus(snapshot.data(), now());
    if (status === "active") return null;
    return status === "expired" ? "code_expired" : "code_used";
  }

  async function handlePreview(req, res, config) {
    await enforceHourlyLimit("preview", requestIpHash(req, config));
    const code = normalizeInviteCode(requestUrl(req).searchParams.get("code"));
    const answer = (valid, reason) =>
      sendJson(res, 200, {
        valid,
        ...(reason ? { reason } : {}),
        rewardDays: config.inviteDays,
        app: config.appId,
      });
    if (!code) return answer(false, "invalid_code");
    let problem = "wrong_app";
    if (isOwnCode(config, code)) {
      problem = await codeProblem(config, code);
    } else if (isPartnerCode(config, code)) {
      ({ problem } = await askPartner(config, "partner-preview", { code }));
    }
    return answer(!problem, problem);
  }

  async function handlePartnerPreview(req, res, config) {
    const { code } = requirePartner(req, config, "partner-preview");
    return sendJson(res, 200, {
      ok: true,
      problem: await codeProblem(config, normalizeInviteCode(code)),
    });
  }

  // Unsigned and read-only: enough to unlock the app at boot, never any codes.
  async function handlePublicStatus(req, res, config) {
    const npub = String(req.headers?.["x-pass-npub"] || "").trim();
    const userHex = decodeNpub(npub);
    if (!userHex) throw passError("invalid_request");
    const snapshot = await grantRef(npub).get();
    const grant = snapshot.exists ? snapshot.data() : {};
    const local = grantPassState(grant);
    const nowMs = now();
    const localEvent = parseStoredEvent(grant.lastSignedPassEventJson);
    if (Number(local.expiresAtMs || 0) > nowMs) {
      return sendJson(
        res,
        200,
        passPayload({
          config,
          grant,
          state: mergePassStates(local),
          event: localEvent,
          nowMs,
        }),
      );
    }
    const relayPass = await fetchRelayPass(config, userHex);
    const state = mergePassStates(local, relayPass.state);
    const relayIsAhead =
      relayPass.event && relayPass.state.expiresAtMs >= state.expiresAtMs;
    return sendJson(
      res,
      200,
      passPayload({
        config,
        grant,
        state,
        event: relayIsAhead ? relayPass.event : localEvent,
        nowMs,
      }),
    );
  }

  async function handleSignedStatus(req, res, config) {
    const { npub, userHex } = await authenticate(req, "status");
    const relayPass = await fetchRelayPass(config, userHex);
    const nowMs = now();
    const result = await db.runTransaction(async (transaction) => {
      const snapshot = await transaction.get(grantRef(npub));
      const grant = snapshot.exists ? snapshot.data() : {};
      const local = grantPassState(grant);
      const state = mergePassStates(local, relayPass.state);
      const storedEvent = parseStoredEvent(grant.lastSignedPassEventJson);
      if (samePassState(local, state)) {
        return { grant, state, event: storedEvent };
      }
      // The other app granted something newer; remember it here too.
      const { event, fields } = signedGrantFields({
        config,
        grant,
        relayPass,
        userHex,
        state,
        nowMs,
      });
      transaction.set(grantRef(npub), { npub, ...fields }, { merge: true });
      return { grant: { ...grant, ...fields }, state, event };
    });

    // Heal relays that missed an earlier publish.
    if (result.event && !samePassState(relayPass.state, result.state)) {
      await publishPass(config, result.event);
    }
    return sendJson(
      res,
      200,
      passPayload({
        config,
        ...result,
        codes: await readCodes(result.grant),
        nowMs,
      }),
    );
  }

  // Free days would run out unused during a subscription. With `saveDays` a
  // subscriber gets their codes now, and the days wait for the next claim.
  async function handleClaimStarter(req, res, config) {
    const { npub, userHex } = await authenticate(req, "claim-starter");
    const saveDays = req.body?.saveDays === true;
    const relayPass = await fetchRelayPass(config, userHex);
    const deviceHash = requestDeviceHash(req, config);
    const ipHash = requestIpHash(req, config);

    const result = await db.runTransaction(async (transaction) => {
      const nowMs = now();
      const snapshot = await transaction.get(grantRef(npub));
      const grant = snapshot.exists ? snapshot.data() : {};
      const current = mergePassStates(grantPassState(grant), relayPass.state);
      if (current.starterClaimed || (saveDays && current.savedDays)) {
        return {
          alreadyClaimed: true,
          grant,
          state: current,
          event: parseStoredEvent(grant.lastSignedPassEventJson),
        };
      }
      if (current.inviteRedeemed) throw passError("already_redeemed", 409);

      const state = saveDays
        ? { ...current, savedDays: config.starterDays }
        : {
            ...current,
            expiresAtMs: Math.max(
              current.expiresAtMs,
              nowMs + (current.savedDays || config.starterDays) * DAY_MS,
            ),
            savedDays: 0,
            starterClaimed: true,
            source: "starter",
          };
      const { event, fields } = signedGrantFields({
        config,
        grant,
        relayPass,
        userHex,
        state,
        nowMs,
      });
      const codes = alreadyHasCodes(grant, current)
        ? null
        : mintCodes(transaction, { config, npub, deviceHash, ipHash, nowMs });
      const next = {
        npub,
        ...fields,
        [saveDays ? "daysSavedAtMs" : "starterClaimedAtMs"]: nowMs,
        ...mintedFields(codes),
        deviceHash,
      };
      transaction.set(grantRef(npub), next, { merge: true });
      return { grant: { ...grant, ...next }, state, event, codes };
    });

    if (!result.alreadyClaimed) await publishPass(config, result.event);
    return sendJson(res, 200, {
      ...passPayload({
        config,
        ...result,
        codes: result.codes || (await readCodes(result.grant)),
        nowMs: now(),
      }),
      alreadyClaimed: Boolean(result.alreadyClaimed),
    });
  }

  // Uses a code made by this app, whichever app the friend typed it into.
  // `eligible` is what that app knows about the friend.
  async function redeemOwnCode(
    config,
    { npub, userHex, code, deviceHash, ipHash, usedOnApp, eligible },
  ) {
    const relayPass = await fetchRelayPass(config, userHex);
    const result = await db.runTransaction(async (transaction) => {
      const nowMs = now();
      const [codeSnapshot, grantSnapshot] = await Promise.all([
        transaction.get(codeRef(code)),
        transaction.get(grantRef(npub)),
      ]);
      if (!codeSnapshot.exists) throw passError("invalid_code", 404);
      const invite = codeSnapshot.data();
      const grant = grantSnapshot.exists ? grantSnapshot.data() : {};
      const current = mergePassStates(grantPassState(grant), relayPass.state);

      // A retry after a lost response is still a success.
      if (invite.redeemedByNpub === npub) {
        return {
          grant,
          state: current,
          event: parseStoredEvent(grant.lastSignedPassEventJson),
          alreadyRedeemed: true,
        };
      }
      if (invite.issuerNpub === npub) throw passError("own_code");
      const status = codeStatus(invite, nowMs);
      if (status === "expired") throw passError("code_expired", 410);
      if (status !== "active") throw passError("code_used", 409);
      if (!eligible || !canUseInvite(current)) {
        throw passError("not_eligible", 409);
      }

      const state = {
        ...current,
        expiresAtMs: Math.max(
          current.expiresAtMs,
          nowMs + config.inviteDays * DAY_MS,
        ),
        inviteRedeemed: true,
        source: "invite",
      };
      const { event, fields } = signedGrantFields({
        config,
        grant,
        relayPass,
        userHex,
        state,
        nowMs,
      });
      transaction.update(codeRef(code), {
        status: "redeemed",
        redeemedByNpub: npub,
        redeemedByNpubHash: sha256(npub),
        redeemedAtMs: nowMs,
        redeemerDeviceHash: deviceHash,
        redeemerIpHash: ipHash,
      });
      const next = {
        npub,
        ...fields,
        redeemedInviteCode: code,
        redeemedFromApp: usedOnApp,
        referredByNpub: invite.issuerNpub,
        referralActivatedAtMs: null,
        deviceHash,
      };
      transaction.set(grantRef(npub), next, { merge: true });
      return { grant: { ...grant, ...next }, state, event };
    });

    if (!result.alreadyRedeemed) await publishPass(config, result.event);
    return result;
  }

  // Uses a code made by the other app. That app keeps the code and the bonus,
  // so it decides; this one remembers the signed pass it answers with. From here
  // on it is the same as an invite used over there and finished here.
  async function redeemPartnerCode(config, { npub, userHex, code, deviceHash, ip }) {
    const [before, relayPass] = await Promise.all([
      grantRef(npub).get(),
      fetchRelayPass(config, userHex),
    ]);
    const known = mergePassStates(
      grantPassState(before.exists ? before.data() : {}),
      relayPass.state,
    );
    const { signedPassEvent } = await askPartner(config, "partner-redeem", {
      npub,
      ip,
      code,
      eligible: canUseInvite(known),
    });
    const homePass = {
      event: signedPassEvent,
      state: readPassEvent(signedPassEvent, {
        issuerHex: config.issuerHex,
        userHex,
      }),
    };
    if (!homePass.state) throw passError("partner_unavailable", 503);

    const result = await db.runTransaction(async (transaction) => {
      const nowMs = now();
      const snapshot = await transaction.get(grantRef(npub));
      const grant = snapshot.exists ? snapshot.data() : {};
      const local = grantPassState(grant);
      const state = mergePassStates(local, homePass.state);
      if (samePassState(local, state)) {
        return { grant, state, event: parseStoredEvent(grant.lastSignedPassEventJson) };
      }
      const { event, fields } = signedGrantFields({
        config,
        grant,
        relayPass: homePass,
        userHex,
        state,
        nowMs,
      });
      const next = { npub, ...fields, deviceHash };
      transaction.set(grantRef(npub), next, { merge: true });
      return { grant: { ...grant, ...next }, state, event, updated: true };
    });
    if (result.updated) await publishPass(config, result.event);
    return result;
  }

  async function handleRedeem(req, res, config) {
    const ip = requestIp(req);
    const ipHash = saltedHash(config, "ip", ip);
    await enforceHourlyLimit("redeem", ipHash);
    const { npub, userHex } = await authenticate(req, "redeem");
    const code = normalizeInviteCode(req.body?.code);
    if (!code) throw passError("invalid_code");
    const friend = {
      npub,
      userHex,
      code,
      deviceHash: requestDeviceHash(req, config),
    };
    let result;
    if (isOwnCode(config, code)) {
      result = await redeemOwnCode(config, {
        ...friend,
        ipHash,
        usedOnApp: config.appId,
        eligible: true,
      });
    } else if (isPartnerCode(config, code)) {
      result = await redeemPartnerCode(config, { ...friend, ip });
    } else {
      throw passError("wrong_app");
    }
    return sendJson(
      res,
      200,
      passPayload({
        config,
        ...result,
        codes: await readCodes(result.grant),
        nowMs: now(),
      }),
    );
  }

  // Called by the other app's backend for a friend who typed this app's code
  // there. Browsers keep separate storage per site, so there is no device to
  // compare; the friend's address still counts towards the bonus limits.
  async function handlePartnerRedeem(req, res, config) {
    const { npub, ip, code, eligible } = requirePartner(req, config, "partner-redeem");
    const userHex = decodeNpub(npub);
    if (!userHex) throw passError("invalid_request");
    const ownCode = normalizeInviteCode(code);
    if (!ownCode || !isOwnCode(config, ownCode)) throw passError("invalid_code");
    const { event } = await redeemOwnCode(config, {
      npub,
      userHex,
      code: ownCode,
      deviceHash: "",
      ipHash: saltedHash(config, "ip", ip),
      usedOnApp: config.partnerAppId,
      eligible: eligible === true,
    });
    return sendJson(res, 200, { ok: true, signedPassEvent: event });
  }

  function creditBlockReason({ invite, issuerState, credits, config, deviceHash, nowMs }) {
    const sameDevice =
      invite.issuerDeviceHash &&
      [invite.redeemerDeviceHash, deviceHash].includes(invite.issuerDeviceHash);
    if (sameDevice) return "same_device";
    if (issuerState.referralCredits >= config.maxReferralCredits) {
      return "issuer_cap_reached";
    }
    const today = credits.filter((creditedAt) => creditedAt > nowMs - DAY_MS);
    if (
      today.length >= CREDITS_PER_IP_DAY ||
      credits.length >= CREDITS_PER_IP_MONTH
    ) {
      return "ip_rate_limit";
    }
    return null;
  }

  // Settles an invite that was redeemed on this app, wherever the friend reached
  // the milestone. Their own codes are minted by the app they finished on.
  async function activateOwnInvite(
    config,
    { npub, userHex, deviceHash, ipHash, finishedOnApp },
  ) {
    const mine = await grantRef(npub).get();
    const inviteCode = mine.exists ? mine.data().redeemedInviteCode : "";
    const inviteBefore = inviteCode ? await codeRef(inviteCode).get() : null;
    const issuerNpub = inviteBefore?.exists ? inviteBefore.data().issuerNpub : "";
    const issuerHex = decodeNpub(issuerNpub);
    const [relayPass, issuerRelayPass] = await Promise.all([
      fetchRelayPass(config, userHex),
      issuerHex ? fetchRelayPass(config, issuerHex) : null,
    ]);

    const result = await db.runTransaction(async (transaction) => {
      const nowMs = now();
      const creditRef = db
        .collection(RATE_LIMIT_COLLECTION)
        .doc(sha256(`credit:${ipHash}`));
      const [grantSnapshot, codeSnapshot, issuerSnapshot, creditSnapshot] =
        await Promise.all([
          transaction.get(grantRef(npub)),
          inviteCode ? transaction.get(codeRef(inviteCode)) : null,
          issuerHex ? transaction.get(grantRef(issuerNpub)) : null,
          transaction.get(creditRef),
        ]);
      const grant = grantSnapshot.exists ? grantSnapshot.data() : {};
      const state = mergePassStates(grantPassState(grant), relayPass.state);
      if (!grant.redeemedInviteCode || grant.referralActivatedAtMs) {
        return {
          grant,
          state,
          event: parseStoredEvent(grant.lastSignedPassEventJson),
          activated: false,
        };
      }

      const { event, fields } = signedGrantFields({
        config,
        grant,
        relayPass,
        userHex,
        state,
        nowMs,
      });
      const codes =
        finishedOnApp === config.appId && !alreadyHasCodes(grant, state)
          ? mintCodes(transaction, {
              config,
              npub,
              deviceHash: deviceHash || grant.deviceHash || "",
              ipHash,
              nowMs,
            })
          : null;
      const next = {
        npub,
        ...fields,
        referralActivatedAtMs: nowMs,
        activatedOnApp: finishedOnApp,
        ...mintedFields(codes),
      };
      transaction.set(grantRef(npub), next, { merge: true });

      let issuerEvent = null;
      const invite = codeSnapshot?.exists ? codeSnapshot.data() : null;
      if (invite?.status === "redeemed" && issuerSnapshot) {
        const issuerGrant = issuerSnapshot.exists ? issuerSnapshot.data() : {};
        const issuerState = mergePassStates(
          grantPassState(issuerGrant),
          issuerRelayPass.state,
        );
        const credits = (
          creditSnapshot.exists ? creditSnapshot.data().timestampsMs || [] : []
        ).filter((creditedAt) => creditedAt > nowMs - 30 * DAY_MS);
        const blockedReason = creditBlockReason({
          invite,
          issuerState,
          credits,
          config,
          deviceHash,
          nowMs,
        });

        if (blockedReason) {
          // Kept for auditing. The friend's own pass is never affected.
          transaction.update(codeRef(inviteCode), {
            creditBlockedReason: blockedReason,
          });
        } else {
          const bonusDays = config.referralBonusDays;
          const nextIssuerState = {
            ...issuerState,
            referralCredits: issuerState.referralCredits + 1,
            // A subscriber's bonus joins the days they are saving.
            ...(issuerState.savedDays
              ? { savedDays: issuerState.savedDays + bonusDays }
              : {
                  expiresAtMs:
                    Math.max(nowMs, issuerState.expiresAtMs) +
                    bonusDays * DAY_MS,
                  source: "referral",
                }),
          };
          const signedIssuer = signedGrantFields({
            config,
            grant: issuerGrant,
            relayPass: issuerRelayPass,
            userHex: issuerHex,
            state: nextIssuerState,
            nowMs,
          });
          issuerEvent = signedIssuer.event;
          transaction.update(codeRef(inviteCode), {
            status: "credited",
            creditedAtMs: nowMs,
          });
          transaction.set(
            grantRef(issuerNpub),
            { npub: issuerNpub, ...signedIssuer.fields },
            { merge: true },
          );
          transaction.set(creditRef, {
            timestampsMs: [...credits, nowMs],
            expiresAt: new Date(nowMs + 30 * DAY_MS),
          });
        }
      }
      return {
        grant: { ...grant, ...next },
        state,
        event,
        issuerEvent,
        codes,
        activated: true,
      };
    });

    if (result.activated) {
      await Promise.all([
        publishPass(config, result.event),
        publishPass(config, result.issuerEvent),
      ]);
    }
    return result;
  }

  // Settles an invite that was redeemed on the other app.
  async function activatePartnerInvite(config, { npub, userHex, deviceHash, ip }) {
    const [before, relayPass] = await Promise.all([
      grantRef(npub).get(),
      fetchRelayPass(config, userHex),
    ]);
    const view = (snapshot) => {
      const grant = snapshot.exists ? snapshot.data() : {};
      return {
        grant,
        state: mergePassStates(grantPassState(grant), relayPass.state),
        event: parseStoredEvent(grant.lastSignedPassEventJson),
        activated: false,
      };
    };
    const current = view(before);
    if (!isActivationPending(config, current.grant, current.state)) return current;
    // The answer names the app that owes the friend their codes. Asking again
    // gives the same answer, so a lost reply only needs a retry.
    const { activatedOnApp: finishedOnApp } = await askPartner(
      config,
      "partner-activate",
      { npub, ip },
    );

    const result = await db.runTransaction(async (transaction) => {
      const nowMs = now();
      const latest = view(await transaction.get(grantRef(npub)));
      const { grant, state } = latest;
      if (grant.referralActivatedAtMs) return latest;
      const { event, fields } = signedGrantFields({
        config,
        grant,
        relayPass,
        userHex,
        state,
        nowMs,
      });
      const codes =
        finishedOnApp === config.appId && !alreadyHasCodes(grant, state)
          ? mintCodes(transaction, {
              config,
              npub,
              deviceHash,
              ipHash: saltedHash(config, "ip", ip),
              nowMs,
            })
          : null;
      const next = {
        npub,
        ...fields,
        referralActivatedAtMs: nowMs,
        activatedOnApp: finishedOnApp,
        ...mintedFields(codes),
      };
      transaction.set(grantRef(npub), next, { merge: true });
      return { grant: { ...grant, ...next }, state, event, codes, activated: true };
    });
    if (result.activated) await publishPass(config, result.event);
    return result;
  }

  async function handleActivate(req, res, config) {
    const { npub, userHex } = await authenticate(req, "activate");
    const deviceHash = requestDeviceHash(req, config);
    const ip = requestIp(req);
    const mine = await grantRef(npub).get();
    const result =
      mine.exists && mine.data().redeemedInviteCode
        ? await activateOwnInvite(config, {
            npub,
            userHex,
            deviceHash,
            ipHash: saltedHash(config, "ip", ip),
            finishedOnApp: config.appId,
          })
        : await activatePartnerInvite(config, { npub, userHex, deviceHash, ip });
    return sendJson(res, 200, {
      ...passPayload({
        config,
        ...result,
        codes: result.codes || (await readCodes(result.grant)),
        nowMs: now(),
      }),
      activated: result.activated,
    });
  }

  // Called by the other app's backend, never by a browser. The friend's real
  // address comes along, or every friend would share that server's daily limit.
  async function handlePartnerActivate(req, res, config) {
    const { npub, ip } = requirePartner(req, config, "partner-activate");
    const userHex = decodeNpub(npub);
    if (!userHex) throw passError("invalid_request");
    const { grant } = await activateOwnInvite(config, {
      npub,
      userHex,
      deviceHash: "",
      ipHash: saltedHash(config, "ip", ip),
      finishedOnApp: config.partnerAppId,
    });
    return sendJson(res, 200, {
      ok: true,
      activatedOnApp: grant.activatedOnApp || null,
    });
  }

  const routes = {
    "POST challenge": issueChallenge,
    "GET preview": handlePreview,
    "GET status": handlePublicStatus,
    "POST status": handleSignedStatus,
    "POST claim-starter": handleClaimStarter,
    "POST redeem": handleRedeem,
    "POST activate": handleActivate,
    "POST partner-activate": handlePartnerActivate,
    "POST partner-preview": handlePartnerPreview,
    "POST partner-redeem": handlePartnerRedeem,
  };

  return async function passesHandler(req, res) {
    const endpoint =
      requestUrl(req).pathname.replace(/\/+$/, "").split("/").pop() || "";
    const handler = routes[`${req.method} ${endpoint}`];
    if (!handler) {
      const known = Object.keys(routes).some((key) =>
        key.endsWith(` ${endpoint}`),
      );
      return sendJson(res, known ? 405 : 404, {
        error: known ? "method_not_allowed" : "not_found",
      });
    }
    const config = getConfig();
    if (!config.configured) {
      return sendJson(res, 503, {
        error: "passes_unavailable",
        configured: false,
      });
    }
    try {
      return await handler(req, res, config);
    } catch (error) {
      if (error?.passCode) {
        return sendJson(res, error.status, {
          error: error.passCode,
          ...error.extra,
        });
      }
      log.error("Access pass request failed", {
        endpoint,
        message: error?.message || String(error),
      });
      return sendJson(res, 500, { error: "passes_failed" });
    }
  };
}

module.exports = {
  CODE_PATTERN,
  buildPassAuthEvent,
  createPassesHandler,
  generateInviteCode,
  getPassesConfig,
  normalizeInviteCode,
};
