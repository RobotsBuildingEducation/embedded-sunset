/* eslint-disable react/prop-types */
import { Box, Button, Spinner, Text } from "@chakra-ui/react";
import { LuCopy, LuSend, LuTicket } from "react-icons/lu";
import GuestPassTicket from "./GuestPassTicket.jsx";

// One Guest Pass on the reward card, with its own code and share button. The
// stub changes once it is sent, so the next friend gets a different one.
export default function GuestPassShareRow({
  code,
  isSent = false,
  sharing,
  t,
}) {
  const send = sharing.canShare ? sharing.share : sharing.copyLink;
  const sendLabel = t(sharing.canShare ? "share" : "copyLink");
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
            <Button
              variant="unstyled"
              display="inline-flex"
              alignItems="center"
              h="auto"
              minW={0}
              py={0.5}
              _hover={{ textDecoration: "underline" }}
              fontSize="xs"
              fontWeight="medium"
              lineHeight="1.3"
              color="appTextMuted"
              leftIcon={<LuCopy size={12} />}
              iconSpacing={1}
              aria-label={`${t("copyCode")}: ${code}`}
              onClick={() => sharing.copyCode(code)}
            >
              {t("copyCode")}
            </Button>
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
            px={2.5}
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
