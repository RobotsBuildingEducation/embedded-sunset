/* eslint-disable react/prop-types */
import { Box, Button, HStack, Spinner, Text } from "@chakra-ui/react";
import { LuCopy, LuLink, LuSend, LuTicket } from "react-icons/lu";
import GuestPassTicket from "./GuestPassTicket.jsx";

// Room around the icon and the word, a little less on the narrowest phones, where
// long words such as "Compartilhar" need it. The row starts that much earlier, so the
// icon still lines up with the code above.
const COPY_PADDING = "clamp(5px, calc((100vw - 345px) / 3), 8px)";

function CopyButton({ icon, label, action, onClick }) {
  return (
    <Button
      variant="unstyled"
      display="inline-flex"
      alignItems="center"
      h="auto"
      minW={0}
      px={COPY_PADDING}
      py="5px"
      border="1px solid"
      borderColor="transparent"
      _hover={{ borderColor: "appBorderStrong" }}
      fontSize="xs"
      fontWeight="medium"
      lineHeight="1.3"
      color="appTextMuted"
      leftIcon={icon}
      iconSpacing={1}
      aria-label={action}
      onClick={onClick}
    >
      {label}
    </Button>
  );
}

// One Guest Pass on the reward card, with its own code, link and share button. The
// stub changes once it is sent, so the next person gets a different one. Devices
// that cannot share get the link as the main button instead.
export default function GuestPassShareRow({
  code,
  isSent = false,
  sharing,
  t,
}) {
  const { canShare } = sharing;
  const send = canShare ? sharing.share : sharing.copyLink;
  const sendLabel = t(canShare ? "share" : "copyLink");
  return (
    <GuestPassTicket
      isCompact
      icon={isSent ? LuSend : LuTicket}
      color={isSent ? "purple.700" : "purple.500"}
    >
      {code ? (
        <>
          <Box flex="1" minW={0}>
            <Text
              fontFamily="mono"
              fontSize={{ base: "13px", sm: "sm" }}
              fontWeight="bold"
              lineHeight="1.3"
              whiteSpace="nowrap"
            >
              {code}
            </Text>
            {/* Side by side they need the short words to fit on small phones. */}
            <HStack
              spacing={{ base: 0, sm: 1 }}
              mt={0.5}
              style={{ marginInlineStart: `calc(-1px - ${COPY_PADDING})` }}
            >
              <CopyButton
                icon={<LuCopy size={12} />}
                label={t(canShare ? "copyCodeShort" : "copyCode")}
                action={`${t("copyCode")}: ${code}`}
                onClick={() => sharing.copyCode(code)}
              />
              {canShare ? (
                <CopyButton
                  icon={<LuLink size={12} />}
                  label={t("copyLinkShort")}
                  action={`${t("copyLink")}: ${code}`}
                  onClick={() => sharing.copyLink(code)}
                />
              ) : null}
            </HStack>
          </Box>
          <Button
            size="sm"
            {...(isSent
              ? { variant: "outline" }
              : {
                  bg: "purple.500",
                  color: "white",
                  _hover: { bg: "purple.600" },
                })}
            flexShrink={0}
            px={{ base: 2, sm: 2.5 }}
            fontSize="xs"
            aria-label={`${sendLabel}: ${code}`}
            onClick={() => send(code)}
          >
            {sendLabel}
          </Button>
        </>
      ) : (
        <Spinner mx="auto" size="sm" color="purple.400" />
      )}
    </GuestPassTicket>
  );
}
