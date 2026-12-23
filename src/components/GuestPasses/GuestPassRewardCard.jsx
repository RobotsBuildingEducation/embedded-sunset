/* eslint-disable react/prop-types */
import { useMemo } from "react";
import { Box, Button, Stack, Text, VStack } from "@chakra-ui/react";
import { PASS_CROSS_APP_ENABLED } from "../../utils/invitePassConfig.js";
import { availablePasses, passDaysLeft } from "../../utils/invitePassModel.js";
import { formatPassDate, guestPassCopy } from "./guestPassCopy.js";
import GuestPassAppsRow from "./GuestPassAppsRow.jsx";
import GuestPassModal from "./GuestPassModal.jsx";
import GuestPassSavedRow from "./GuestPassSavedRow.jsx";
import GuestPassShareRow from "./GuestPassShareRow.jsx";
import useGuestPassSharing from "./useGuestPassSharing.js";

const TITLES = {
  starter: "starterTitle",
  activated: "activatedTitle",
  subscriber: "subscriberTitle",
};

// What finishing the tutorial earned, or a gift for subscribers, with every
// pass ready to send.
export default function GuestPassRewardCard({
  kind,
  onClose,
  userLanguage,
  status,
  sharedCodes = [],
  onShared,
  art,
  showBothApps = PASS_CROSS_APP_ENABLED,
}) {
  const isGift = kind === "subscriber";
  const t = useMemo(
    () =>
      guestPassCopy(userLanguage, {
        ...status,
        // Days saved during a subscription can add up to more than a starter.
        starterDays: Math.max(status.starterDays, passDaysLeft(status)),
      }),
    [status, userLanguage],
  );
  const sharing = useGuestPassSharing({ t, onShared });
  const available = availablePasses(status);
  // Empty places while the codes load, so the card does not jump.
  const codes = status.passes
    ? available.map((pass) => pass.code)
    : Array.from({ length: status.guestPasses }, () => "");
  // Someone whose subscription ended may have given some away already.
  const hasPasses = codes.length > 0;
  const passesHeading =
    codes.length < status.guestPasses
      ? t("paywallPassesTitle", { count: codes.length })
      : t("passesHeading");

  let subtitle = t("rewardBody");
  if (isGift) {
    subtitle = t(showBothApps ? "subscriberBodyBoth" : "subscriberBody");
  } else if (!hasPasses) {
    subtitle = t("passUntil", {
      date: formatPassDate(userLanguage, status.freeAccessUntilMs),
    });
  }

  return (
    <GuestPassModal
      onClose={onClose}
      title={t(TITLES[kind] || TITLES.starter)}
      subtitle={subtitle}
      footer={
        <VStack w="100%" spacing={1}>
          {hasPasses ? (
            <Text
              fontSize="xs"
              lineHeight="1.4"
              textAlign="center"
              color="appTextMuted"
              sx={{ textWrap: "balance" }}
            >
              {t("passesNote")}
            </Text>
          ) : null}
          <Button variant="ghost" w="100%" onClick={onClose}>
            {t("continueLabel")}
          </Button>
        </VStack>
      }
      art={art}
    >
      {/* Short screens show the passes first, so they are never out of sight. */}
      <Box
        _empty={{ display: "none" }}
        sx={{ "@media (max-height: 900px)": { order: 1 } }}
      >
        {isGift ? <GuestPassSavedRow status={status} t={t} /> : null}
        {kind === "starter" && showBothApps ? <GuestPassAppsRow t={t} /> : null}
      </Box>
      {hasPasses ? (
        <Text
          fontSize="sm"
          fontWeight="bold"
          lineHeight="1.3"
          textAlign="center"
          color="appTextMuted"
        >
          {passesHeading}
        </Text>
      ) : null}
      <Stack spacing={2.5} _empty={{ display: "none" }}>
        {codes.map((code, index) => (
          <GuestPassShareRow
            key={code || index}
            code={code}
            isSent={sharedCodes.includes(code)}
            sharing={sharing}
            t={t}
          />
        ))}
      </Stack>
    </GuestPassModal>
  );
}
