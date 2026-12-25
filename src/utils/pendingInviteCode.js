// An invite link only remembers its code here. The code is not used up until
// the friend has an account, so link previews and bounces cost nothing.
const PENDING_INVITE_KEY = "rbe:pending_invite_code";
const INVITE_CODE_PATTERN = /^(PIY|RBE)-[A-Z0-9]{4}-[A-Z0-9]{4}$/;

function browserStorage() {
  try {
    return typeof window === "undefined" ? null : window.localStorage;
  } catch {
    return null;
  }
}

// Accepts what people really type or paste: spaces, lowercase, no dashes, or
// the whole invite link.
export function normalizeInviteCode(value) {
  let text = String(value || "").trim();
  const fromLink = text.match(/[?&]invite=([^&#\s]+)/i);
  if (fromLink) text = fromLink[1];
  const compact = text.toUpperCase().replace(/[^A-Z0-9]/g, "");
  const code = `${compact.slice(0, 3)}-${compact.slice(3, 7)}-${compact.slice(7)}`;
  return INVITE_CODE_PATTERN.test(code) ? code : "";
}

export function readPendingInviteCode() {
  try {
    return normalizeInviteCode(browserStorage()?.getItem(PENDING_INVITE_KEY));
  } catch {
    return "";
  }
}

export function savePendingInviteCode(code) {
  try {
    browserStorage()?.setItem(PENDING_INVITE_KEY, normalizeInviteCode(code));
  } catch {
    // The friend can still type the code in Settings.
  }
}

export function clearPendingInviteCode() {
  try {
    browserStorage()?.removeItem(PENDING_INVITE_KEY);
  } catch {
    // Storage can be unavailable in restricted embedded browsers.
  }
}

// Stashes ?invite=CODE and removes it from the address bar, keeping every other
// parameter. Returns the captured code, or "" when there was no usable one.
export function captureInviteCodeFromLocation() {
  if (typeof window === "undefined") return "";
  const url = new URL(window.location.href);
  if (!url.searchParams.has("invite")) return "";
  const code = normalizeInviteCode(url.searchParams.get("invite"));
  if (code) savePendingInviteCode(code);
  url.searchParams.delete("invite");
  window.history.replaceState(window.history.state, "", url.href);
  return code;
}
