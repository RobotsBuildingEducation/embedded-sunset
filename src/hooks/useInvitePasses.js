import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { INVITE_PASSES_ENABLED } from "../utils/invitePassConfig.js";
import {
  applyPassPayload,
  emptyPassStatus,
  hasMintedPasses,
  isFinalRedeemError,
  isPassActive,
  nextPassAction,
} from "../utils/invitePassModel.js";
import {
  activateInvite,
  claimStarterPass,
  claimSubscriberGift,
  getPassStatus,
  getSignedPassStatus,
  redeemInviteCode,
} from "../utils/invitePassesApi.js";
import {
  cachePassEvent,
  fetchPassFromRelays,
  readCachedPass,
} from "../utils/nostrPassReader.js";
import { canSilentlySignPatreonProof } from "../utils/patreonNostrProof.js";
import {
  clearPendingInviteCode,
  readPendingInviteCode,
} from "../utils/pendingInviteCode.js";

// The app never waits longer than this for an answer about passes.
const RESOLVE_TIMEOUT_MS = 5000;
const RECHECK_TTL_MS = 5 * 60 * 1000;
const CODES_TTL_MS = 30 * 1000;
const REWARD_KEY_PREFIX = "rbe:pass_reward:";
const SHARED_CODES_KEY = "rbe:pass_shared_codes";

// What each claim asks for, and the card that shows what it brought.
const CLAIMS = {
  activate: { claim: activateInvite, reward: "activated" },
  "claim-starter": { claim: claimStarterPass, reward: "starter" },
  "claim-gift": { claim: claimSubscriberGift, reward: "subscriber" },
};

const store = {
  get(key) {
    try {
      return window.localStorage.getItem(key) || "";
    } catch {
      return "";
    }
  },
  set(key, value) {
    try {
      if (value) window.localStorage.setItem(key, value);
      else window.localStorage.removeItem(key);
    } catch {
      // Storage can be unavailable in restricted embedded browsers.
    }
  },
};

function readSharedCodes() {
  try {
    const codes = JSON.parse(store.get(SHARED_CODES_KEY) || "[]");
    return Array.isArray(codes) ? codes : [];
  } catch {
    return [];
  }
}

const initialState = (npub) => ({
  npub,
  status: emptyPassStatus(),
  resolved: !INVITE_PASSES_ENABLED || !npub,
  // A reward survives a reload until the learner has actually seen it.
  reward: INVITE_PASSES_ENABLED && npub ? store.get(REWARD_KEY_PREFIX + npub) : "",
});

export default function useInvitePasses(npub) {
  const [state, setState] = useState(() => initialState(npub));
  // Expiry is judged when the learner returns to the site, not in the middle of
  // a question.
  const [checkedAtMs, setCheckedAtMs] = useState(() => Date.now());
  const [sharedCodes, setSharedCodes] = useState(readSharedCodes);
  const busyRef = useRef(false);
  const signerRefusedRef = useRef(false);
  // After a failure, wait for the learner to return or reconnect.
  const retryBlockedRef = useRef(false);
  const lastRefreshAtRef = useRef(0);
  const lastCodesAtRef = useRef(0);
  const [actionFailed, setActionFailed] = useState(false);

  // Ignores answers that arrive after the account changed.
  const patch = useCallback(
    (change) =>
      setState((current) => {
        const base = current.npub === npub ? current : initialState(npub);
        return { ...base, ...change(base) };
      }),
    [npub],
  );

  const receive = useCallback(
    (payload) => {
      cachePassEvent(npub, payload.signedPassEvent);
      patch(({ status }) => ({
        status: applyPassPayload(status, payload),
        resolved: true,
      }));
    },
    [npub, patch],
  );

  const receiveSignedPass = useCallback(
    (pass) => {
      if (!pass) return;
      patch(({ status }) =>
        status.fromServer || status.freeAccessUntilMs >= pass.freeAccessUntilMs
          ? {}
          : { status: applyPassPayload(status, pass) },
      );
    },
    [patch],
  );

  const refresh = useCallback(
    async ({ signed = false } = {}) => {
      if (!INVITE_PASSES_ENABLED || !npub) return false;
      lastRefreshAtRef.current = Date.now();
      try {
        receive(await (signed ? getSignedPassStatus(npub) : getPassStatus(npub)));
        return true;
      } catch {
        return false;
      }
    },
    [npub, receive],
  );

  useEffect(() => {
    if (!INVITE_PASSES_ENABLED || !npub) return undefined;
    let active = true;
    const settle = () => active && patch(() => ({ resolved: true }));
    const timer = setTimeout(settle, RESOLVE_TIMEOUT_MS);
    signerRefusedRef.current = false;
    retryBlockedRef.current = false;
    lastCodesAtRef.current = 0;
    setActionFailed(false);
    patch(() => ({}));
    (async () => {
      const cached = await readCachedPass(npub);
      if (active) receiveSignedPass(cached);
      if (!(await refresh()) && active) {
        const fromRelays = await fetchPassFromRelays(npub);
        if (active) receiveSignedPass(fromRelays);
      }
      settle();
    })();
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [npub, patch, receiveSignedPass, refresh]);

  const { status, resolved, reward } = useMemo(
    () => (state.npub === npub ? state : initialState(npub)),
    [npub, state],
  );

  useEffect(() => {
    if (!INVITE_PASSES_ENABLED || !npub) return undefined;
    const recheck = () => {
      if (document.visibilityState !== "visible") return;
      retryBlockedRef.current = false;
      setCheckedAtMs(Date.now());
      if (
        !status.fromServer ||
        Date.now() - lastRefreshAtRef.current > RECHECK_TTL_MS
      ) {
        void refresh();
      }
    };
    document.addEventListener("visibilitychange", recheck);
    window.addEventListener("online", recheck);
    return () => {
      document.removeEventListener("visibilitychange", recheck);
      window.removeEventListener("online", recheck);
    };
  }, [npub, refresh, status.fromServer]);

  // Codes are only sent to the account that proves it owns them. `silent` skips
  // that when it would open a browser extension's signing prompt.
  const loadPasses = useCallback(
    async ({ silent = false } = {}) => {
      if (!status.fromServer || !hasMintedPasses(status)) return;
      if (silent && !canSilentlySignPatreonProof()) return;
      if (Date.now() - lastCodesAtRef.current < CODES_TTL_MS) return;
      lastCodesAtRef.current = Date.now();
      await refresh({ signed: true });
    },
    [refresh, status],
  );

  const isWelcome = reward === "welcome";
  const needsRewardCodes = Boolean(reward && !isWelcome && !status.passes);
  useEffect(() => {
    if (needsRewardCodes) void loadPasses({ silent: true });
  }, [needsRewardCodes, loadPasses]);

  const setReward = useCallback(
    (kind) => {
      store.set(REWARD_KEY_PREFIX + npub, kind);
      patch(() => ({ reward: kind }));
    },
    [npub, patch],
  );
  const dismissReward = useCallback(() => setReward(""), [setReward]);

  // Throws InvitePassError so the code form can explain what went wrong.
  const redeem = useCallback(
    async (code) => {
      const payload = await redeemInviteCode(npub, code);
      clearPendingInviteCode();
      receive(payload);
    },
    [npub, receive],
  );

  // True while something earned is still on its way, so the paywall can wait for
  // it instead of flashing. A failed attempt stops the wait.
  const hasDueAction = useCallback(
    (context) =>
      INVITE_PASSES_ENABLED &&
      !actionFailed &&
      Boolean(
        nextPassAction({
          ...context,
          status,
          pendingCode: readPendingInviteCode(),
        }),
      ),
    [actionFailed, status],
  );

  // Collects whatever the learner has earned; what they won is then in `reward`.
  // Resolves to the reason when their friend's code cannot be used.
  const runDueAction = useCallback(
    async (context) => {
      if (
        !INVITE_PASSES_ENABLED ||
        busyRef.current ||
        retryBlockedRef.current ||
        signerRefusedRef.current
      ) {
        return null;
      }
      const pendingCode = readPendingInviteCode();
      const action = nextPassAction({ ...context, status, pendingCode });
      // Members already have access, so a friend's code stays usable.
      if (pendingCode && context.patreonVerified) clearPendingInviteCode();
      if (!action) return null;
      // A returning learner can finish a friend's invite right away: let them
      // see the welcome before the card with their own passes.
      if (action === "activate" && reward === "welcome") return null;
      busyRef.current = true;
      try {
        if (action === "redeem") {
          await redeem(pendingCode);
          setActionFailed(false);
          setReward("welcome");
          return null;
        }
        const { claim, reward: earned } = CLAIMS[action];
        const payload = await claim(npub);
        receive(payload);
        setActionFailed(false);
        // No codes means they were already handed out on the other app.
        if (payload.passes?.length) setReward(earned);
        return null;
      } catch (error) {
        if (action === "redeem" && isFinalRedeemError(error?.code)) {
          clearPendingInviteCode();
          // Any other reward that is due can be collected right away.
          setCheckedAtMs(Date.now());
          return { failedCode: error.code };
        }
        setActionFailed(true);
        retryBlockedRef.current = true;
        if (error?.code === "signer_unavailable") signerRefusedRef.current = true;
        // Another tab or device got there first: catch up with it.
        if (error?.status === 409) void refresh();
        return null;
      } finally {
        busyRef.current = false;
      }
    },
    [npub, receive, redeem, refresh, reward, setReward, status],
  );

  const markShared = useCallback((code) => {
    setSharedCodes((current) => {
      if (current.includes(code)) return current;
      const next = [...current, code].slice(-30);
      store.set(SHARED_CODES_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  return useMemo(
    () => ({
      enabled: INVITE_PASSES_ENABLED,
      status,
      resolved,
      // Rewards with passes wait for the codes, so there is something to share.
      reward: isWelcome || status.passes ? reward : "",
      sharedCodes,
      checkedAtMs,
      verified: isPassActive(status, checkedAtMs),
      refresh,
      loadPasses,
      redeem,
      hasDueAction,
      runDueAction,
      dismissReward,
      markShared,
    }),
    [
      status,
      isWelcome,
      resolved,
      reward,
      sharedCodes,
      checkedAtMs,
      refresh,
      loadPasses,
      redeem,
      hasDueAction,
      runDueAction,
      dismissReward,
      markShared,
    ],
  );
}
