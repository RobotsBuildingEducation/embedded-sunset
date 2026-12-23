/* global require, module */

// Signed Nostr access passes (kind 30078), shared by Piyali and Robots
// Building Education. Each backend holds the same issuer key, so either app
// can verify a pass the other one granted without calling the other project.
// See INVITE_INCENTIVES_PLAN.md.

const crypto = require("node:crypto");
const { finalizeEvent, getPublicKey, nip19, verifyEvent } = require("nostr-tools");

const PASS_EVENT_KIND = 30078;
const PASS_TAG = "rbe-access-pass";
const PASS_VERSION = 1;
const DEFAULT_RELAYS = [
  "wss://relay.ditto.pub",
  "wss://relay.primal.net",
  "wss://nos.lol",
];
const RELAY_TIMEOUT_MS = 3000;
const PASS_SOURCES = new Set(["starter", "invite", "referral"]);

function sha256(value) {
  return crypto.createHash("sha256").update(String(value)).digest("hex");
}

// The public event never names the user: only someone who already knows the
// key can compute this subject and look the pass up.
function passSubject(userHex) {
  return sha256(`${PASS_TAG}:${String(userHex || "").toLowerCase()}`);
}

function passIdentifier(userHex) {
  return `${PASS_TAG}:${passSubject(userHex)}`;
}

function decodeIssuerSecret(nsec) {
  try {
    const decoded = nip19.decode(String(nsec || "").trim());
    return decoded.type === "nsec" ? decoded.data : null;
  } catch {
    return null;
  }
}

function emptyPassState() {
  return {
    expiresAtMs: 0,
    starterClaimed: false,
    inviteRedeemed: false,
    referralCredits: 0,
    savedDays: 0,
    source: null,
  };
}

function wholeNumber(value) {
  const parsed = Math.floor(Number(value));
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
}

function normalizePassState(value) {
  const state = value && typeof value === "object" ? value : {};
  return {
    expiresAtMs: wholeNumber(state.expiresAtMs),
    starterClaimed: Boolean(state.starterClaimed),
    inviteRedeemed: Boolean(state.inviteRedeemed),
    referralCredits: wholeNumber(state.referralCredits),
    // A subscriber's free days, kept until they start them. Starting them is
    // the starter claim, so there is nothing left to save after it.
    savedDays: state.starterClaimed ? 0 : wholeNumber(state.savedDays),
    source: PASS_SOURCES.has(state.source) ? state.source : null,
  };
}

// Access only ever moves forward, so merging two views can never take time
// away from someone or reopen a claim they already used.
function mergePassStates(...states) {
  return states.reduce((merged, value) => {
    const next = normalizePassState(value);
    const starterClaimed = merged.starterClaimed || next.starterClaimed;
    return {
      expiresAtMs: Math.max(merged.expiresAtMs, next.expiresAtMs),
      starterClaimed,
      inviteRedeemed: merged.inviteRedeemed || next.inviteRedeemed,
      referralCredits: Math.max(merged.referralCredits, next.referralCredits),
      savedDays: starterClaimed ? 0 : Math.max(merged.savedDays, next.savedDays),
      source:
        next.source && next.expiresAtMs >= merged.expiresAtMs
          ? next.source
          : merged.source,
    };
  }, emptyPassState());
}

function samePassState(left, right) {
  const a = normalizePassState(left);
  const b = normalizePassState(right);
  return (
    a.expiresAtMs === b.expiresAtMs &&
    a.starterClaimed === b.starterClaimed &&
    a.inviteRedeemed === b.inviteRedeemed &&
    a.referralCredits === b.referralCredits &&
    a.savedDays === b.savedDays
  );
}

function signPassEvent({
  secretKey,
  userHex,
  state,
  app,
  nowMs,
  previousCreatedAt = 0,
}) {
  const normalized = normalizePassState(state);
  return finalizeEvent(
    {
      kind: PASS_EVENT_KIND,
      // Relays keep only the newest replaceable event, so two grants inside
      // the same second still need increasing timestamps.
      created_at: Math.max(
        Math.floor(nowMs / 1000),
        wholeNumber(previousCreatedAt) + 1,
      ),
      tags: [
        ["d", passIdentifier(userHex)],
        ["t", PASS_TAG],
        ["v", String(PASS_VERSION)],
      ],
      content: JSON.stringify({
        v: PASS_VERSION,
        sub: passSubject(userHex),
        expiresAtMs: normalized.expiresAtMs,
        starterClaimed: normalized.starterClaimed,
        inviteRedeemed: normalized.inviteRedeemed,
        referralCredits: normalized.referralCredits,
        savedDays: normalized.savedDays,
        source: normalized.source,
        updatedBy: app,
      }),
    },
    secretKey,
  );
}

// Returns the pass state only for an untampered event from our issuer that
// was written for this exact user.
function readPassEvent(event, { issuerHex, userHex }) {
  if (!event || typeof event !== "object" || !issuerHex || !userHex) return null;
  if (event.kind !== PASS_EVENT_KIND || event.pubkey !== issuerHex) return null;
  const identifier = (event.tags || []).find((tag) => tag?.[0] === "d")?.[1];
  if (identifier !== passIdentifier(userHex)) return null;

  try {
    // Copy the signed fields: nostr-tools caches its verdict on the object, so
    // an edited copy of a verified event could otherwise look verified.
    const { id, pubkey, created_at, kind, tags, content, sig } = event;
    if (!verifyEvent({ id, pubkey, created_at, kind, tags, content, sig })) {
      return null;
    }
    const parsed = JSON.parse(content);
    if (parsed?.v !== PASS_VERSION || parsed.sub !== passSubject(userHex)) {
      return null;
    }
    return normalizePassState(parsed);
  } catch {
    return null;
  }
}

function relayRequest({ url, timeoutMs, WebSocketImpl, onOpen, onMessage }) {
  return new Promise((resolve, reject) => {
    let socket;
    let settled = false;
    const finish = (error, value) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      try {
        socket?.close();
      } catch {
        // The socket may already be closed.
      }
      if (error) reject(error);
      else resolve(value);
    };
    const timer = setTimeout(
      () => finish(new Error("relay_timeout")),
      timeoutMs,
    );

    try {
      socket = new WebSocketImpl(url);
    } catch (error) {
      finish(error);
      return;
    }
    socket.onopen = () => {
      try {
        onOpen(socket);
      } catch (error) {
        finish(error);
      }
    };
    socket.onerror = () => finish(new Error("relay_error"));
    socket.onclose = () => finish(new Error("relay_closed"));
    socket.onmessage = (message) => {
      try {
        onMessage(JSON.parse(String(message.data)), finish);
      } catch {
        // Ignore malformed relay frames.
      }
    };
  });
}

function createPassRelayClient({
  relays = DEFAULT_RELAYS,
  timeoutMs = RELAY_TIMEOUT_MS,
  WebSocketImpl = typeof WebSocket === "undefined" ? null : WebSocket,
} = {}) {
  return {
    async fetchEvents({ issuerHex, userHex }) {
      if (!WebSocketImpl || !issuerHex || !userHex) return [];
      const results = await Promise.allSettled(
        relays.map((url) => {
          const events = [];
          return relayRequest({
            url,
            timeoutMs,
            WebSocketImpl,
            onOpen: (socket) =>
              socket.send(
                JSON.stringify([
                  "REQ",
                  "pass",
                  {
                    kinds: [PASS_EVENT_KIND],
                    authors: [issuerHex],
                    "#d": [passIdentifier(userHex)],
                    limit: 1,
                  },
                ]),
              ),
            onMessage: ([type, , payload], finish) => {
              if (type === "EVENT") events.push(payload);
              if (type === "EOSE" || type === "CLOSED") finish(null, events);
            },
          });
        }),
      );
      return results.flatMap((result) =>
        result.status === "fulfilled" ? result.value : [],
      );
    },

    // Returns how many relays stored the event.
    async publish(event) {
      if (!WebSocketImpl || !event) return 0;
      const results = await Promise.allSettled(
        relays.map((url) =>
          relayRequest({
            url,
            timeoutMs,
            WebSocketImpl,
            onOpen: (socket) => socket.send(JSON.stringify(["EVENT", event])),
            onMessage: ([type, id, accepted, reason], finish) => {
              if (type !== "OK" || id !== event.id) return;
              if (accepted) finish(null, true);
              else finish(new Error(String(reason || "relay_rejected")));
            },
          }),
        ),
      );
      return results.filter((result) => result.status === "fulfilled").length;
    },
  };
}

module.exports = {
  DEFAULT_RELAYS,
  PASS_EVENT_KIND,
  PASS_TAG,
  createPassRelayClient,
  decodeIssuerSecret,
  emptyPassState,
  getPublicKey,
  mergePassStates,
  normalizePassState,
  passIdentifier,
  passSubject,
  readPassEvent,
  samePassState,
  signPassEvent,
};
