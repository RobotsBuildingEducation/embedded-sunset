import { PASS_DEFAULTS } from "./invitePassConfig.js";

const DAY_MS = 24 * 60 * 60 * 1000;

// Answers that will not change on a retry, so the pending code is dropped.
const FINAL_REDEEM_ERRORS = new Set([
  "invalid_code",
  "code_used",
  "code_expired",
  "own_code",
  "not_eligible",
  "wrong_app",
]);

export const isFinalRedeemError = (code) => FINAL_REDEEM_ERRORS.has(code);

export function emptyPassStatus() {
  return {
    fromServer: false,
    freeAccessUntilMs: 0,
    accessSource: null,
    starterClaimed: false,
    inviteRedeemed: false,
    activationPending: false,
    referralCreditsCount: 0,
    savedDays: 0,
    maxReferralCredits: PASS_DEFAULTS.maxReferralCredits,
    starterDays: PASS_DEFAULTS.starterDays,
    inviteDays: PASS_DEFAULTS.inviteDays,
    referralBonusDays: PASS_DEFAULTS.referralBonusDays,
    guestPasses: PASS_DEFAULTS.guestPasses,
    clockSkewMs: 0,
    passes: null,
  };
}

// `passes` stays as it was when a response leaves the codes out.
export function applyPassPayload(current, payload, { nowMs = Date.now() } = {}) {
  const next = { ...(current || emptyPassStatus()) };
  for (const key of Object.keys(emptyPassStatus())) {
    if (payload[key] !== undefined && payload[key] !== null) {
      next[key] = payload[key];
    }
  }
  if (Number(payload.serverNowMs) > 0) {
    next.fromServer = true;
    next.clockSkewMs = Number(payload.serverNowMs) - nowMs;
  }
  return next;
}

export function isPassActive(status, nowMs = Date.now()) {
  return (
    Number(status?.freeAccessUntilMs || 0) >
    nowMs + Number(status?.clockSkewMs || 0)
  );
}

export function passDaysLeft(status, nowMs = Date.now()) {
  const remaining =
    Number(status?.freeAccessUntilMs || 0) -
    (nowMs + Number(status?.clockSkewMs || 0));
  return Math.max(0, Math.ceil(remaining / DAY_MS));
}

// The account's own free days have not started yet. A subscriber may already be
// saving them (`savedDays`).
export const hasUnusedStarter = (status) =>
  Boolean(status?.fromServer && !status.starterClaimed && !status.inviteRedeemed);

// Guest Passes are for accounts that never got free days before.
export const canRedeemInvite = (status) =>
  hasUnusedStarter(status) && !status.savedDays;

export const hasMintedPasses = (status) =>
  Boolean(
    status?.starterClaimed ||
      status?.savedDays ||
      (status?.inviteRedeemed && !status.activationPending),
  );

export const canStillEarn = (status) =>
  Number(status?.referralCreditsCount || 0) <
  Number(status?.maxReferralCredits || 0);

export const availablePasses = (status) =>
  (status?.passes || []).filter((pass) => pass.status === "active");

// What, if anything, the account has earned but not received yet. Deriving it
// from progress (instead of firing once) makes a dropped request self-heal.
export function nextPassAction({
  status,
  pendingCode = "",
  accountReady = false,
  patreonResolved = false,
  patreonVerified = false,
  hasFinishedTutorial = false,
}) {
  if (!status?.fromServer || !accountReady || !patreonResolved) return null;
  // A friend's gift comes first: claiming a starter pass would rule it out.
  if (pendingCode && !patreonVerified) return "redeem";
  if (status.activationPending) return hasFinishedTutorial ? "activate" : null;
  if (!hasUnusedStarter(status)) return null;
  // Subscribers get theirs as a gift, whatever they have done so far.
  if (patreonVerified) return status.savedDays ? null : "claim-gift";
  return hasFinishedTutorial ? "claim-starter" : null;
}

// `step` is the learner's saved place in the course.
export const isPastTutorial = (step, tutorialEndIndex) =>
  step === "subscription" ||
  step === "award" ||
  Number(step) > tutorialEndIndex;

export const buildInviteUrl = (code, baseUrl) =>
  `${baseUrl}/?invite=${encodeURIComponent(code)}`;

// Row state for a Guest Pass. "sent" is only this browser's memory of sharing
// it, so one single-use link is not handed to two friends by accident.
export function guestPassState(pass, sharedCodes = []) {
  if (pass.status === "credited") return "credited";
  if (pass.status === "redeemed") {
    return pass.bonusUnavailable ? "joined" : "waiting";
  }
  if (pass.status !== "active") return "expired";
  return sharedCodes.includes(pass.code) ? "sent" : "available";
}
