import { getDevicePassHash } from "./devicePassId.js";
import { fetchWithTimeout } from "./fetchWithTimeout.js";
import { signNostrProof } from "./patreonNostrProof.js";

const PASSES_ENDPOINT = "/api/passes";
const READ_TIMEOUT_MS = 6000;
// Grants wait for the relays, so they get longer than a plain read.
const WRITE_TIMEOUT_MS = 15000;
// These may also have to reach the other app's backend.
const CHECK_TIMEOUT_MS = 15000;
const CROSS_APP_TIMEOUT_MS = 25000;

export class InvitePassError extends Error {
  constructor(code, status = 0) {
    super(code);
    this.name = "InvitePassError";
    this.code = code;
    this.status = status;
  }
}

async function request(path, init = {}, timeoutMs = READ_TIMEOUT_MS) {
  let response;
  try {
    response = await fetchWithTimeout(
      `${PASSES_ENDPOINT}/${path}`,
      { ...init, headers: { Accept: "application/json", ...init.headers } },
      timeoutMs,
    );
  } catch {
    throw new InvitePassError("network");
  }
  const payload = await response.json().catch(() => null);
  if (!response.ok || !payload) {
    throw new InvitePassError(payload?.error || "network", response.status);
  }
  return payload;
}

const post = (path, body, timeoutMs) =>
  request(
    path,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    },
    timeoutMs,
  );

async function signedPost(
  action,
  npub,
  body = {},
  timeoutMs = WRITE_TIMEOUT_MS,
) {
  const { challengeId, eventTemplate } = await post("challenge", {
    npub,
    action,
  });
  let signedEvent;
  try {
    signedEvent = await signNostrProof(eventTemplate);
  } catch {
    throw new InvitePassError("signer_unavailable");
  }
  return post(action, { challengeId, signedEvent, ...body }, timeoutMs);
}

export const getPassStatus = (npub) =>
  request("status", { headers: { "X-Pass-Npub": npub } });

export const getSignedPassStatus = (npub) => signedPost("status", npub);

// Looks a code up without using it, and throws the reason when it is no good.
export async function checkInviteCode(code) {
  const { valid, reason } = await request(
    `preview?code=${encodeURIComponent(code)}`,
    {},
    CHECK_TIMEOUT_MS,
  );
  if (!valid) throw new InvitePassError(reason || "invalid_code");
}

export const claimStarterPass = async (npub) =>
  signedPost("claim-starter", npub, { deviceHash: await getDevicePassHash() });

// For subscribers: their codes now, their free days saved until they need them.
export const claimSubscriberGift = async (npub) =>
  signedPost("claim-starter", npub, {
    deviceHash: await getDevicePassHash(),
    saveDays: true,
  });

export const redeemInviteCode = async (npub, code) =>
  signedPost(
    "redeem",
    npub,
    { code, deviceHash: await getDevicePassHash() },
    CROSS_APP_TIMEOUT_MS,
  );

export const activateInvite = async (npub) =>
  signedPost(
    "activate",
    npub,
    { deviceHash: await getDevicePassHash() },
    CROSS_APP_TIMEOUT_MS,
  );
