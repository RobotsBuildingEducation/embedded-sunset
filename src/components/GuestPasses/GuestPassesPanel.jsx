/* eslint-disable react/prop-types */
import { useEffect, useMemo } from "react";
import {
  Accordion,
  AccordionButton,
  AccordionIcon,
  AccordionItem,
  AccordionPanel,
  Box,
  Heading,
  HStack,
  IconButton,
  Stack,
  Text,
  useToast,
} from "@chakra-ui/react";
import {
  LuCheck,
  LuClock,
  LuCopy,
  LuGift,
  LuLink,
  LuSend,
  LuShare2,
  LuTicket,
  LuTimerOff,
  LuUserCheck,
} from "react-icons/lu";
import { APP_SQUIRCLE_SHAPE } from "../../theme.js";
import { PASS_CROSS_APP_ENABLED } from "../../utils/invitePassConfig.js";
import {
  availablePasses,
  canRedeemInvite,
  canStillEarn,
  guestPassState,
  passDaysLeft,
} from "../../utils/invitePassModel.js";
import { formatPassDate, guestPassCopy } from "./guestPassCopy.js";
import { PrimaryButton } from "./GuestPassModal.jsx";
import GuestPassSavedRow from "./GuestPassSavedRow.jsx";
import GuestPassTicket from "./GuestPassTicket.jsx";
import InviteCodeForm from "./InviteCodeForm.jsx";
import useGuestPassSharing from "./useGuestPassSharing.js";

const STATES = {
  available: { icon: LuTicket, color: "purple.500", label: "stateAvailable" },
  sent: { icon: LuSend, color: "purple.700", label: "stateSent" },
  waiting: { icon: LuClock, color: "#0284c7", label: "stateWaiting" },
  joined: { icon: LuUserCheck, color: "#0284c7", label: "stateJoined" },
  credited: { icon: LuCheck, color: "#2f855a", label: "stateCredited" },
  expired: { icon: LuTimerOff, color: "#718096", label: "stateExpired" },
};

const useCopy = (userLanguage, status) =>
  useMemo(() => guestPassCopy(userLanguage, status), [status, userLanguage]);

function PassRow({ pass, state, t, sharing }) {
  const { icon, color, label } = STATES[state];
  const canSend = state === "available" || state === "sent";
  return (
    <GuestPassTicket icon={icon} color={color} isMuted={state === "expired"}>
      <Box flex="1" minW={0}>
        <Text
          fontFamily="mono"
          fontSize="sm"
          fontWeight="bold"
          whiteSpace="nowrap"
        >
          {pass.code}
        </Text>
        <Text fontSize="xs" lineHeight="1.35" color="appTextMuted">
          {t(label)}
        </Text>
      </Box>
      {canSend ? (
        <HStack spacing={1} flexShrink={0}>
          <IconButton
            size="sm"
            variant="ghost"
            icon={<LuCopy size={17} />}
            aria-label={`${t("copyCode")}: ${pass.code}`}
            title={t("copyCode")}
            onClick={() => sharing.copyCode(pass.code)}
          />
          <IconButton
            // The share sheet copies links too, so narrow phones skip this one.
            display={{
              base: sharing.canShare ? "none" : "inline-flex",
              sm: "inline-flex",
            }}
            size="sm"
            variant="ghost"
            icon={<LuLink size={17} />}
            aria-label={`${t("copyLink")}: ${pass.code}`}
            title={t("copyLink")}
            onClick={() => sharing.copyLink(pass.code)}
          />
          {sharing.canShare ? (
            <IconButton
              size="sm"
              bg="purple.500"
              color="white"
              _hover={{ bg: "purple.600" }}
              icon={<LuShare2 size={17} />}
              aria-label={`${t("share")}: ${pass.code}`}
              title={t("share")}
              onClick={() => sharing.share(pass.code)}
            />
          ) : null}
        </HStack>
      ) : null}
    </GuestPassTicket>
  );
}

function ActivePassCard({ status, userLanguage, t }) {
  return (
    <Box
      borderRadius="24px"
      style={{ cornerShape: APP_SQUIRCLE_SHAPE }}
      p={5}
      color="white"
      bg="purple.500"
    >
      <HStack spacing={2} fontSize="sm" fontWeight="bold">
        <LuGift size={17} aria-hidden="true" />
        <Text>{t("passActive")}</Text>
      </HStack>
      <Text
        mt={1.5}
        fontSize={{ base: "xl", sm: "2xl" }}
        fontWeight="black"
        lineHeight="1.2"
      >
        {t("daysLeft", { days: passDaysLeft(status) })}
      </Text>
      <Text mt={1.5} fontSize="sm" fontWeight="semibold" lineHeight="1.45">
        {t("passUntil", {
          date: formatPassDate(userLanguage, status.freeAccessUntilMs),
        })}
        {PASS_CROSS_APP_ENABLED ? ` ${t("crossApp")}` : ""}
      </Text>
    </Box>
  );
}

// "Have an invite code?", only for accounts that can still use one.
function InviteCodeEntry({ userLanguage, passes }) {
  const t = useCopy(userLanguage, passes.status);
  const toast = useToast();
  if (!canRedeemInvite(passes.status)) return null;
  return (
    <InviteCodeForm
      t={t}
      onRedeem={passes.redeem}
      onRedeemed={() =>
        toast({
          title: t("redeemedTitle"),
          description: t("redeemedBody"),
          status: "success",
          duration: 8000,
          isClosable: true,
          position: "top",
        })
      }
    />
  );
}

// Settings → Subscription: how long the running free pass lasts.
export function ActiveGuestPass({ userLanguage, passes }) {
  const t = useCopy(userLanguage, passes.status);
  if (!passes.verified) return null;
  return (
    <Box pb={5}>
      <ActivePassCard
        status={passes.status}
        userLanguage={userLanguage}
        t={t}
      />
    </Box>
  );
}

function PassesAccordion({ userLanguage, passes }) {
  const { status, sharedCodes, markShared } = passes;
  const t = useCopy(userLanguage, status);
  const sharing = useGuestPassSharing({ t, onShared: markShared });
  if (!status.passes?.length) return null;
  return (
    <Accordion allowToggle>
      <AccordionItem border="none">
        <AccordionButton
          gap={3}
          px={4}
          py={3.5}
          textAlign="start"
          bg="appSurfaceMuted"
          borderWidth="1px"
          borderColor="appBorder"
          borderRadius="24px"
          _hover={{ bg: "appSurfaceMuted" }}
          style={{ cornerShape: APP_SQUIRCLE_SHAPE }}
        >
          <Box as={LuTicket} boxSize="22px" flexShrink={0} color="purple.500" aria-hidden="true" />
          <Box flex="1" minW={0}>
            <Text fontWeight="bold" lineHeight="1.3">
              {t("passesTitle")}
            </Text>
            <Text fontSize="xs" lineHeight="1.4" color="appTextMuted">
              {t("earned", {
                count: status.referralCreditsCount,
                max: status.maxReferralCredits,
              })}
            </Text>
          </Box>
          <AccordionIcon color="appTextMuted" />
        </AccordionButton>
        <AccordionPanel px={0} pt={4} pb={1}>
          <Box mb={3.5} _empty={{ display: "none" }}>
            <GuestPassSavedRow status={status} t={t} />
          </Box>
          {!status.savedDays &&
          canStillEarn(status) &&
          availablePasses(status).length > 0 ? (
            <Text mb={3.5} fontSize="sm" lineHeight="1.45" color="appTextMuted">
              {t("rewardBody")}
            </Text>
          ) : null}
          <Stack spacing={3}>
            {status.passes.map((pass) => (
              <PassRow
                key={pass.code}
                pass={pass}
                state={guestPassState(pass, sharedCodes)}
                t={t}
                sharing={sharing}
              />
            ))}
          </Stack>
        </AccordionPanel>
      </AccordionItem>
    </Accordion>
  );
}

// Settings → Subscription: the learner's own passes, folded so the
// membership stays in view right below.
export default function GuestPassesPanel({ userLanguage, passes }) {
  return (
    <Stack spacing={5} pb={5} _empty={{ display: "none" }}>
      <PassesAccordion userLanguage={userLanguage} passes={passes} />
      <InviteCodeEntry userLanguage={userLanguage} passes={passes} />
    </Stack>
  );
}

// /subscription: a second way back in, below the membership.
export function InvitePaywallOptions({ userLanguage, passes }) {
  const { status, sharedCodes, markShared, loadPasses } = passes;
  const t = useCopy(userLanguage, status);
  const sharing = useGuestPassSharing({ t, onShared: markShared });
  const available = availablePasses(status);
  const next =
    available.find((pass) => !sharedCodes.includes(pass.code)) || available[0];

  // Without an extension's signing prompt: nobody asked for the codes yet.
  useEffect(() => {
    void loadPasses?.({ silent: true });
  }, [loadPasses]);

  return (
    <>
      {next && canStillEarn(status) ? (
        <Box
          bg="appSurfaceMuted"
          borderWidth="1px"
          borderColor="appBorder"
          borderRadius="28px"
          style={{ cornerShape: APP_SQUIRCLE_SHAPE }}
          p={{ base: 4, md: 5 }}
          textAlign="left"
        >
          <Heading size="sm">
            {t("paywallPassesTitle", { count: available.length })}
          </Heading>
          <Text
            mt={1.5}
            mb={4}
            fontSize="sm"
            lineHeight="1.45"
            color="appTextMuted"
          >
            {t("paywallPassesBody")}
          </Text>
          <PrimaryButton
            size="md"
            leftIcon={sharing.canShare ? <LuShare2 /> : <LuLink />}
            onClick={() =>
              sharing.canShare
                ? sharing.share(next.code)
                : sharing.copyLink(next.code)
            }
          >
            {t(sharing.canShare ? "sharePass" : "copyLink")}
          </PrimaryButton>
        </Box>
      ) : null}
      <InviteCodeEntry userLanguage={userLanguage} passes={passes} />
    </>
  );
}
