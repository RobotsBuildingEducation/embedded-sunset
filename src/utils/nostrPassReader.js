// Reads access passes signed by our backends (Nostr kind 30078). A pass is
// trusted only when it carries the issuer's signature for this exact account.
import { sha256Hex } from "./devicePassId.js";
import { PASS_ISSUER_NPUB, PASS_RELAYS } from "./invitePassConfig.js";

const PASS_EVENT_KIND = 30078;
const PASS_TAG = "rbe-access-pass";
const RELAY_TIMEOUT_MS = 3000;
const CACHE_KEY_PREFIX = "rbe:pass_event:";

const passSubject = (userHex) => sha256Hex(`${PASS_TAG}:${userHex}`);

async function decodePublicKeys(npub, issuerNpub) {
  const { nip19 } = await import("nostr-tools");
  const toHex = (value) => {
    const decoded = nip19.decode(value);
    if (decoded.type !== "npub") throw new Error("Invalid Nostr public key");
    return decoded.data;
  };
  return { userHex: toHex(npub), issuerHex: toHex(issuerNpub) };
}

export async function verifyPassEvent(
  event,
  { npub, issuerNpub = PASS_ISSUER_NPUB } = {},
) {
  if (!event || !npub || !issuerNpub) return null;
  try {
    const { verifyEvent } = await import("nostr-tools");
    const { userHex, issuerHex } = await decodePublicKeys(npub, issuerNpub);
    if (event.kind !== PASS_EVENT_KIND || event.pubkey !== issuerHex) return null;
    const subject = await passSubject(userHex);
    const identifier = event.tags.find((tag) => tag[0] === "d")?.[1];
    if (identifier !== `${PASS_TAG}:${subject}`) return null;
    const { id, pubkey, created_at, kind, tags, content, sig } = event;
    if (!verifyEvent({ id, pubkey, created_at, kind, tags, content, sig })) {
      return null;
    }
    const state = JSON.parse(content);
    if (state?.v !== 1 || state.sub !== subject) return null;
    return {
      freeAccessUntilMs: Math.max(0, Number(state.expiresAtMs) || 0),
      accessSource: state.source || null,
      starterClaimed: Boolean(state.starterClaimed),
      inviteRedeemed: Boolean(state.inviteRedeemed),
      referralCreditsCount: Math.max(0, Number(state.referralCredits) || 0),
      savedDays: Math.max(0, Number(state.savedDays) || 0),
      signedPassEvent: event,
    };
  } catch {
    return null;
  }
}

export function cachePassEvent(npub, event) {
  if (!npub || !event) return;
  try {
    window.localStorage.setItem(
      `${CACHE_KEY_PREFIX}${npub}`,
      JSON.stringify(event),
    );
  } catch {
    // Storage can be unavailable in restricted embedded browsers.
  }
}

export async function readCachedPass(npub, options = {}) {
  try {
    const raw = window.localStorage.getItem(`${CACHE_KEY_PREFIX}${npub}`);
    return raw ? await verifyPassEvent(JSON.parse(raw), { npub, ...options }) : null;
  } catch {
    return null;
  }
}

async function queryRelays(filter) {
  const { SimplePool } = await import("nostr-tools");
  const pool = new SimplePool();
  try {
    return await new Promise((resolve) => {
      const events = [];
      const timer = setTimeout(() => resolve(events), RELAY_TIMEOUT_MS);
      pool.subscribeEose(PASS_RELAYS, filter, {
        maxWait: RELAY_TIMEOUT_MS,
        onevent: (event) => events.push(event),
        onclose: () => {
          clearTimeout(timer);
          resolve(events);
        },
      });
    });
  } finally {
    pool.destroy();
  }
}

// Used when our own backend cannot be reached.
export async function fetchPassFromRelays(
  npub,
  { issuerNpub = PASS_ISSUER_NPUB, query = queryRelays } = {},
) {
  if (!npub || !issuerNpub) return null;
  try {
    const { userHex, issuerHex } = await decodePublicKeys(npub, issuerNpub);
    const events = await query({
      kinds: [PASS_EVENT_KIND],
      authors: [issuerHex],
      "#d": [`${PASS_TAG}:${await passSubject(userHex)}`],
    });
    const passes = await Promise.all(
      events.map((event) => verifyPassEvent(event, { npub, issuerNpub })),
    );
    return (
      passes
        .filter(Boolean)
        .sort((a, b) => b.freeAccessUntilMs - a.freeAccessUntilMs)[0] || null
    );
  } catch {
    return null;
  }
}
