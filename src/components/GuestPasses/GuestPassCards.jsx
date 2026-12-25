/* eslint-disable react/prop-types */
import { useEffect, useState } from "react";
import { useToast } from "@chakra-ui/react";
import { useLocation } from "react-router-dom";
import { useSceneVeilStore } from "../../useSceneVeilStore.jsx";
import { guestPassCopy, inviteErrorKey } from "./guestPassCopy.js";
import GuestPassRewardCard from "./GuestPassRewardCard.jsx";
import GuestPassWelcomeCard from "./GuestPassWelcomeCard.jsx";

const RETRY_MS = 400;

const isAnotherDialogOpen = () =>
  Boolean(document.querySelector('[role="dialog"], [role="alertdialog"]'));

// Decides which Guest Pass card is due and shows it once the screen is free:
// never over the opening veil, a transition or another dialog.
export default function GuestPassCards({
  npub,
  passes,
  rewards,
  userLanguage,
  isBusy,
}) {
  const { pathname } = useLocation();
  const toast = useToast();
  const isVeiled = useSceneVeilStore((state) => state.phase !== "off");
  const [shown, setShown] = useState("");
  const { status, reward } = passes;
  const { failedCode, clearFailedInvite } = rewards;

  // Only for something already unlocked: a friend's gift right after creating
  // the account, everyone else's reward once the tutorial is finished.
  const isLearning = Boolean(npub) && /^\/(q|onboarding)\//.test(pathname);
  const due = isLearning ? reward : "";

  useEffect(() => {
    if (!due || shown || isBusy || isVeiled) return undefined;
    const show = () => {
      if (!isAnotherDialogOpen()) setShown(due);
    };
    show();
    const timer = setInterval(show, RETRY_MS);
    return () => clearInterval(timer);
  }, [due, isBusy, isVeiled, shown]);

  // An account that cannot use its friend's link is told why.
  useEffect(() => {
    if (!failedCode) return;
    toast({
      title: guestPassCopy(userLanguage, status)(inviteErrorKey(failedCode)),
      status: "info",
      duration: 9000,
      isClosable: true,
      position: "top",
    });
    clearFailedInvite();
  }, [clearFailedInvite, failedCode, status, toast, userLanguage]);

  const close = () => {
    setShown("");
    passes.dismissReward();
  };

  if (!shown) return null;
  if (shown === "welcome") {
    return (
      <GuestPassWelcomeCard
        onClose={close}
        userLanguage={userLanguage}
        status={status}
      />
    );
  }
  return (
    <GuestPassRewardCard
      kind={shown}
      onClose={close}
      userLanguage={userLanguage}
      status={status}
      sharedCodes={passes.sharedCodes}
      onShared={passes.markShared}
    />
  );
}
