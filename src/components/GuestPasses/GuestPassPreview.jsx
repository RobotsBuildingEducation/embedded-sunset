/* eslint-disable react/prop-types */
import { useMemo, useState } from "react";
import {
  Box,
  Button,
  ChakraProvider,
  Heading,
  Text,
  Wrap,
  useColorMode,
} from "@chakra-ui/react";
import { appTheme } from "../../theme.js";
import { themeColors, useThemeStore } from "../../useThemeStore.jsx";
import { InvitePassError } from "../../utils/invitePassesApi.js";
import { emptyPassStatus, isPassActive } from "../../utils/invitePassModel.js";
import SubscriptionGate from "../SubscriptionGate.jsx";
import SubscriptionSettingsPanel from "../SubscriptionSettingsPanel.jsx";
import GuestPassesPanel, {
  ActiveGuestPass,
  InvitePaywallOptions,
} from "./GuestPassesPanel.jsx";
import GuestPassRewardCard from "./GuestPassRewardCard.jsx";
import GuestPassWelcomeCard from "./GuestPassWelcomeCard.jsx";

// Development only, at /passes: every Guest Pass screen with sample codes. No
// account or network. /passes?view=welcome&lang=es&theme=dark&color=blue
const DAY = 24 * 60 * 60 * 1000;
const NEW = { ...emptyPassStatus(), fromServer: true };
const pass = (code, status) => ({ code, status });
const READY = ["RBE-TEST-AAAA", "RBE-TEST-BBBB", "RBE-TEST-CCCC"].map((code) =>
  pass(code, "active"),
);
const MIXED = [
  pass("RBE-TEST-AAAA", "credited"),
  pass("RBE-TEST-BBBB", "redeemed"),
  pass("RBE-TEST-CCCC", "active"),
  pass("RBE-TEST-DDDD", "active"),
  pass("RBE-TEST-EEEE", "expired"),
];
const RUNNING = {
  ...NEW,
  starterClaimed: true,
  freeAccessUntilMs: Date.now() + 15 * DAY - 1,
  passes: READY,
};

const VIEWS = {
  welcome: {
    label: "Friend creates an account",
    status: { ...RUNNING, passes: null },
  },
  activated: { label: "Friend finishes the tutorial", status: RUNNING },
  starter: { label: "No invite: finishes the tutorial", status: RUNNING },
  subscriber: {
    label: "Subscriber gift",
    status: { ...NEW, savedDays: 15, passes: READY },
  },
  settings: {
    label: "Settings",
    status: { ...RUNNING, referralCreditsCount: 1, passes: MIXED },
  },
  subscriberSettings: {
    label: "Settings, subscriber",
    status: { ...NEW, savedDays: 30, referralCreditsCount: 1, passes: MIXED },
  },
  paywall: {
    label: "Paywall, passes left",
    status: { ...RUNNING, freeAccessUntilMs: 0 },
  },
  code: { label: "Paywall, invite code", status: NEW },
};

const query = new URLSearchParams(window.location.search);
if (themeColors.includes(query.get("color"))) {
  useThemeStore.getState().hydrateThemeColor(query.get("color"));
}
// Phones have a share sheet; most desktop browsers do not.
if (query.has("share")) {
  Object.defineProperty(navigator, "share", {
    value: async () => {},
    configurable: true,
  });
}

function Preview() {
  const { colorMode, setColorMode } = useColorMode();
  const themeColor = useThemeStore((state) => state.themeColor);
  const hydrateThemeColor = useThemeStore((state) => state.hydrateThemeColor);
  const [view, setView] = useState(query.get("view") || "");
  const [lang, setLang] = useState(query.get("lang") || "en");
  const [sharedCodes, setSharedCodes] = useState(["RBE-TEST-DDDD"]);
  const status = VIEWS[view]?.status;
  const passes = useMemo(
    () =>
      status && {
        enabled: true,
        status,
        sharedCodes,
        verified: isPassActive(status),
        markShared: (code) => setSharedCodes((codes) => [...codes, code]),
        redeem: async () => {
          throw new InvitePassError("code_used", 409);
        },
      },
    [sharedCodes, status],
  );
  const card = {
    onClose: () => setView(""),
    userLanguage: lang,
    status,
    art: {
      robot: query.get("robot") || undefined,
      sticker: query.get("sticker") || undefined,
    },
  };

  return (
    <Box minH="100dvh" p={5} textAlign="left">
      <Heading size="md">Guest Pass cards</Heading>
      <Text mt={1} mb={4} fontSize="sm" color="appTextMuted">
        Sample codes only.
      </Text>
      <Wrap mb={3}>
        {Object.entries(VIEWS).map(([id, { label }]) => (
          <Button
            key={id}
            size="sm"
            variant={view === id ? "solid" : "outline"}
            onClick={() => setView(id)}
          >
            {label}
          </Button>
        ))}
      </Wrap>
      <Wrap mb={6}>
        <Button size="xs" onClick={() => setLang(lang === "en" ? "es" : "en")}>
          {lang === "en" ? "Español" : "English"}
        </Button>
        <Button
          size="xs"
          onClick={() => setColorMode(colorMode === "dark" ? "light" : "dark")}
        >
          {colorMode === "dark" ? "Light" : "Dark"}
        </Button>
        {themeColors.map((color) => (
          <Button
            key={color}
            size="xs"
            variant={themeColor === color ? "solid" : "outline"}
            onClick={() => hydrateThemeColor(color)}
          >
            {color}
          </Button>
        ))}
      </Wrap>
      {view === "welcome" && <GuestPassWelcomeCard {...card} showBothApps />}
      {["starter", "activated", "subscriber"].includes(view) && (
        <GuestPassRewardCard
          {...card}
          kind={view}
          showBothApps
          sharedCodes={sharedCodes}
          onShared={passes.markShared}
        />
      )}
      {["settings", "subscriberSettings"].includes(view) && (
        <Box maxW="512px" mx="auto" bg="appSurface" borderRadius="28px" p={6}>
          <ActiveGuestPass userLanguage={lang} passes={passes} />
          <GuestPassesPanel userLanguage={lang} passes={passes} />
          <SubscriptionSettingsPanel
            appLanguage={lang}
            statusPayload={
              view === "settings"
                ? { configured: true }
                : {
                    configured: true,
                    authorized: true,
                    linked: true,
                    subscription: { status: "active" },
                  }
            }
          />
        </Box>
      )}
      {["paywall", "code"].includes(view) && (
        <SubscriptionGate
          appLanguage={lang}
          inviteOptions={
            <InvitePaywallOptions userLanguage={lang} passes={passes} />
          }
        />
      )}
    </Box>
  );
}

export default function GuestPassPreview() {
  return (
    <ChakraProvider theme={appTheme}>
      <Preview />
    </ChakraProvider>
  );
}
