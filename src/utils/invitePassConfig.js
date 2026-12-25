// Guest Passes: shared settings. The backend (functions/passes.js) is the
// authority on every number here; these defaults only fill the text
// until its first answer arrives.
const env = import.meta.env || {};
const isOn = (value) => String(value || "").toLowerCase() === "true";

export const INVITE_PASSES_ENABLED = isOn(env.VITE_INVITE_PASSES_ENABLED);
export const PASS_ISSUER_NPUB = String(env.VITE_PASS_ISSUER_NPUB || "").trim();
// Turn on once Piyali's passes are live too, so the app never promises access
// that does not work yet.
export const PASS_CROSS_APP_ENABLED = isOn(env.VITE_PASS_CROSS_APP_ENABLED);

export const PASS_DEFAULTS = {
  starterDays: 15,
  inviteDays: 15,
  referralBonusDays: 15,
  guestPasses: 3,
  maxReferralCredits: 3,
};

export const PASS_RELAYS = [
  "wss://relay.ditto.pub",
  "wss://relay.primal.net",
  "wss://nos.lol",
];

const PUBLIC_APP_URL = "https://robotsbuildingeducation.com";

export function inviteBaseUrl() {
  // Local and preview builds share links that open the same build.
  if (typeof window === "undefined" || env.PROD) return PUBLIC_APP_URL;
  return window.location.origin;
}
