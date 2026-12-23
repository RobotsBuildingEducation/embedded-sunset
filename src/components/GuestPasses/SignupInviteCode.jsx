/* eslint-disable react/prop-types */
import { useMemo } from "react";
import { Center, HStack, Text } from "@chakra-ui/react";
import { LuCheck } from "react-icons/lu";
import { emptyPassStatus } from "../../utils/invitePassModel.js";
import { guestPassCopy } from "./guestPassCopy.js";
import InviteCodeForm from "./InviteCodeForm.jsx";

// `invite` comes from useSignupInviteCode, once per page: a code added in one
// form shows as added in the others.
export default function SignupInviteCode({ invite, userLanguage }) {
  const t = useMemo(
    () => guestPassCopy(userLanguage, emptyPassStatus()),
    [userLanguage],
  );
  const { isHidden, isAdded, onRedeem, onRedeemed } = invite;
  if (isHidden) return null;
  if (isAdded) {
    return (
      <HStack
        role="status"
        justify="center"
        w="100%"
        minH="48px"
        px={3}
        py={2}
        spacing={2}
        border="2px solid"
        borderColor="green.500"
        borderRadius="14px"
        bg="color-mix(in srgb, #2fbf71 22%, var(--chakra-colors-appSurface))"
        color="appText"
      >
        <Center
          flexShrink={0}
          boxSize="24px"
          borderRadius="full"
          bg="#1b7f4d"
          color="white"
        >
          <LuCheck size={16} strokeWidth={3.5} aria-hidden="true" />
        </Center>
        <Text fontSize="15px" fontWeight="bold">{t("codeAdded")}</Text>
      </HStack>
    );
  }
  return (
    <InviteCodeForm
      t={t}
      submitLabel={t("codeAdd")}
      onRedeem={onRedeem}
      onRedeemed={onRedeemed}
    />
  );
}
