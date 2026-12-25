import { useCallback, useMemo } from "react";
import { useToast } from "@chakra-ui/react";
import {
  inviteBaseUrl,
  PASS_CROSS_APP_ENABLED,
} from "../../utils/invitePassConfig.js";
import { buildInviteUrl } from "../../utils/invitePassModel.js";

// Copies text and says so. Resolves to whether it worked.
export function useCopyText(t) {
  const toast = useToast();
  return useCallback(
    async (text, message, duration = 2200) => {
      let copied = true;
      try {
        await navigator.clipboard.writeText(text);
      } catch {
        copied = false;
      }
      toast({
        title: t(copied ? message : "copyFailed"),
        status: copied ? "success" : "error",
        duration,
        position: "top",
      });
      return copied;
    },
    [t, toast],
  );
}

export default function useGuestPassSharing({ t, onShared }) {
  const copyText = useCopyText(t);
  const canShare =
    typeof navigator !== "undefined" && typeof navigator.share === "function";

  const copy = useCallback(
    async (code, text, message) => {
      if (await copyText(text, message)) onShared?.(code);
    },
    [copyText, onShared],
  );

  return useMemo(() => {
    const linkFor = (code) => buildInviteUrl(code, inviteBaseUrl());
    const copyLink = (code) => copy(code, linkFor(code), "linkCopied");
    return {
      canShare,
      copyLink,
      copyCode: (code) => copy(code, code, "codeCopied"),
      share: async (code) => {
        try {
          await navigator.share({
            text: t(PASS_CROSS_APP_ENABLED ? "shareTextBoth" : "shareText"),
            url: linkFor(code),
          });
          onShared?.(code);
        } catch (error) {
          // Closing the share sheet is a choice, not a failure.
          if (error?.name !== "AbortError") await copyLink(code);
        }
      },
    };
  }, [canShare, copy, onShared, t]);
}
