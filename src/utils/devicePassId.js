// A random per-browser id, hashed before it is sent. The backend only uses it
// to tell whether an invite was redeemed on the same device that issued it.
const DEVICE_PASS_KEY = "rbe:device_pass_id";

export async function sha256Hex(value) {
  const digest = await globalThis.crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(String(value)),
  );
  return Array.from(new Uint8Array(digest), (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");
}

export async function getDevicePassHash() {
  try {
    let id = window.localStorage.getItem(DEVICE_PASS_KEY);
    if (!id) {
      id = globalThis.crypto.randomUUID();
      window.localStorage.setItem(DEVICE_PASS_KEY, id);
    }
    return await sha256Hex(id);
  } catch {
    return "";
  }
}
