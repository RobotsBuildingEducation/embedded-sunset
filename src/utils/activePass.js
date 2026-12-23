import { INVITE_PASSES_ENABLED } from "./invitePassConfig.js";
import { getPassStatus } from "./invitePassesApi.js";
import { applyPassPayload, isPassActive } from "./invitePassModel.js";
import {
  cachePassEvent,
  fetchPassFromRelays,
  readCachedPass,
} from "./nostrPassReader.js";

// Startup needs a yes or no before it picks a route. A pass this browser already
// knows answers at once; the relays only matter when our backend is down.
export async function hasActivePass(npub) {
  if (!INVITE_PASSES_ENABLED || !npub) return false;
  if (isPassActive(await readCachedPass(npub))) return true;
  try {
    const payload = await getPassStatus(npub);
    cachePassEvent(npub, payload.signedPassEvent);
    return isPassActive(applyPassPayload(null, payload));
  } catch {
    return isPassActive(await fetchPassFromRelays(npub));
  }
}
