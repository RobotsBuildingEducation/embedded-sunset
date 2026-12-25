import { useCallback, useEffect, useMemo, useState } from "react";
import { ensureAppCheckReady } from "../database/firebaseResources";
import { getUserStep } from "../utility/nosql";
import { hasUnusedStarter, isPastTutorial } from "../utils/invitePassModel.js";
import {
  getPatreonStatus,
  restorePatreonSession,
} from "../utils/patreonApi.js";
import { PATREON_AUTH_ENABLED } from "../utils/patreonFeature.js";
import { canSilentlySignPatreonProof } from "../utils/patreonNostrProof.js";
import { resolvePatreonStatus } from "../utils/patreonRecoveryState.js";

// The paywall never waits longer than this for a pass that is on its way.
const COLLECT_TIMEOUT_MS = 12000;

// Connects the course to Guest Passes: a friend's code is used as soon as the
// account exists, finishing the tutorial earns the learner's own reward, and a
// subscriber gets theirs as a gift. All of it comes from saved progress, so a
// dropped connection only delays it.
export default function usePassRewards({
  npub,
  passes,
  tutorialEndIndex,
  isMember,
  onMember,
  isPaused = false,
}) {
  const { status, checkedAtMs, runDueAction, hasDueAction } = passes;
  const [progress, setProgress] = useState({ npub: "", step: null });
  const [memberCheckedNpub, setMemberCheckedNpub] = useState("");
  const [failedInvite, setFailedInvite] = useState({ npub: "", code: "" });
  const [hasGivenUp, setHasGivenUp] = useState(false);

  const hasDaysWaiting = hasUnusedStarter(status);
  const canReceive =
    Boolean(npub) && (hasDaysWaiting || status.activationPending);
  const isProgressKnown = Boolean(npub) && progress.npub === npub;
  const hasFinishedTutorial =
    isProgressKnown && isPastTutorial(progress.step, tutorialEndIndex);

  useEffect(() => {
    if (!canReceive || isProgressKnown) return undefined;
    let active = true;
    ensureAppCheckReady()
      .then(() => getUserStep(npub))
      .then(
        (step) => active && setProgress({ npub, step }),
        // Tried again when the learner returns or reconnects.
        () => {},
      );
    return () => {
      active = false;
    };
  }, [canReceive, checkedAtMs, isProgressKnown, npub]);

  const finishTutorial = useCallback(
    () => setProgress({ npub, step: "subscription" }),
    [npub],
  );

  // Members keep their free days for later, and a new device does not know yet
  // whether this account is one.
  const needsMemberCheck =
    PATREON_AUTH_ENABLED &&
    hasDaysWaiting &&
    hasFinishedTutorial &&
    !isMember &&
    memberCheckedNpub !== npub;
  useEffect(() => {
    if (!needsMemberCheck || isPaused) return undefined;
    let active = true;
    resolvePatreonStatus({
      npub,
      getStatus: getPatreonStatus,
      restoreStatus: (key) =>
        restorePatreonSession(key, { allowExtension: false }),
      canRestore: canSilentlySignPatreonProof(),
    })
      .then((payload) => {
        if (active && payload?.authorized) onMember();
      })
      .catch(() => {})
      .finally(() => {
        if (active) setMemberCheckedNpub(npub);
      });
    return () => {
      active = false;
    };
  }, [isPaused, needsMemberCheck, npub, onMember]);

  const context = useMemo(
    () => ({
      accountReady: isProgressKnown && !isPaused,
      patreonResolved: !needsMemberCheck,
      patreonVerified: isMember,
      hasFinishedTutorial,
    }),
    [hasFinishedTutorial, isMember, isPaused, isProgressKnown, needsMemberCheck],
  );

  useEffect(() => {
    void runDueAction(context).then((result) => {
      if (result) setFailedInvite({ npub, code: result.failedCode });
    });
    // checkedAtMs retries when the learner returns or reconnects.
  }, [checkedAtMs, context, npub, runDueAction]);

  const isWaiting =
    passes.enabled &&
    Boolean(npub) &&
    !isPaused &&
    !passes.verified &&
    (!passes.resolved ||
      (canReceive && !isProgressKnown) ||
      hasDueAction({ ...context, patreonResolved: true }));
  useEffect(() => {
    if (!isWaiting) return undefined;
    setHasGivenUp(false);
    const timer = setTimeout(() => setHasGivenUp(true), COLLECT_TIMEOUT_MS);
    return () => clearTimeout(timer);
  }, [isWaiting]);

  const failedCode = failedInvite.npub === npub ? failedInvite.code : "";
  const clearFailedInvite = useCallback(
    () => setFailedInvite({ npub: "", code: "" }),
    [],
  );

  return useMemo(
    () => ({
      isCollecting: isWaiting && !hasGivenUp,
      failedCode,
      clearFailedInvite,
      finishTutorial,
    }),
    [
      clearFailedInvite,
      failedCode,
      finishTutorial,
      hasGivenUp,
      isWaiting,
    ],
  );
}
