import { useState } from "react";
import { inviteErrorKey } from "../components/GuestPasses/guestPassCopy.js";
import { INVITE_PASSES_ENABLED } from "../utils/invitePassConfig.js";
import { checkInviteCode } from "../utils/invitePassesApi.js";
import {
  normalizeInviteCode,
  readPendingInviteCode,
  savePendingInviteCode,
} from "../utils/pendingInviteCode.js";

// The state behind every invite code field.
export default function useInviteCodeField({ onRedeem, onRedeemed }) {
  const [value, setValue] = useState("");
  const [errorKey, setErrorKey] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const change = (event) => {
    setValue(event.target.value);
    setErrorKey("");
  };

  const submit = async (event) => {
    event.preventDefault();
    const code = normalizeInviteCode(value);
    if (!code) {
      setErrorKey("errorInvalid");
      return;
    }
    setErrorKey("");
    setIsSaving(true);
    try {
      await onRedeem(code);
      onRedeemed?.();
    } catch (error) {
      setErrorKey(inviteErrorKey(error?.code));
    } finally {
      setIsSaving(false);
    }
  };

  return { value, change, errorKey, isSaving, submit };
}

// For friends with a code instead of a link and no account yet: it is
// remembered just like a link's, and unlocks once the account exists.
export function useSignupInviteCode() {
  const [isHidden] = useState(
    () => !INVITE_PASSES_ENABLED || Boolean(readPendingInviteCode()),
  );
  const [isAdded, setIsAdded] = useState(false);
  return {
    isHidden,
    isAdded,
    onRedeem: async (code) => {
      await checkInviteCode(code);
      savePendingInviteCode(code);
    },
    onRedeemed: () => setIsAdded(true),
  };
}
