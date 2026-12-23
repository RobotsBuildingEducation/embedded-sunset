/* eslint-disable react/prop-types */
import { useRef } from "react";
import {
  Button,
  Input,
  Modal,
  ModalBody,
  ModalCloseButton,
  ModalContent,
  ModalHeader,
  ModalOverlay,
  Text,
  VStack,
} from "@chakra-ui/react";
import {
  nativeModalMotionProps,
  nativeOverlayMotionProps,
} from "../../../utility/modalMotion";
import SignupInviteCode from "../../GuestPasses/SignupInviteCode.jsx";
import { landingCopy } from "./classicLandingCopy.js";

// Opened from the header once the sign-up form has scrolled away. The name can
// be left empty, so joining from here stays quick.
export default function ClassicSignupModal({
  onClose,
  userLanguage,
  colorScheme,
  userName,
  setUserName,
  onCreateAccount,
  isCreatingAccount,
  secretKeyWarning,
  errorMessage,
  inviteCode,
}) {
  const dialogRef = useRef(null);
  const copy = landingCopy(userLanguage);
  const name = userName.trim();
  const isDisabled = Boolean(secretKeyWarning) || name.length === 1;
  return (
    <Modal
      isOpen
      onClose={() => !isCreatingAccount && onClose()}
      isCentered
      initialFocusRef={dialogRef}
      motionPreset="none"
      returnFocusOnClose={false}
    >
      <ModalOverlay motionProps={nativeOverlayMotionProps} />
      <ModalContent
        ref={dialogRef}
        motionProps={nativeModalMotionProps}
        bg="appSurface"
        borderRadius="28px"
        w="calc(100% - 24px)"
        maxW="400px"
        textAlign="center"
      >
        <ModalHeader pt={8} pb={2} px={12} fontSize="2xl">
          {copy.startTitle}
        </ModalHeader>
        <ModalCloseButton
          aria-label={userLanguage === "es" ? "Cerrar" : "Close"}
          top={4}
          right={4}
        />
        <ModalBody px={6} pb={6}>
          <VStack
            as="form"
            align="stretch"
            spacing={3}
            onSubmit={(event) => {
              event.preventDefault();
              if (!isDisabled && !isCreatingAccount) onCreateAccount(name);
            }}
          >
            <Input
              aria-label={copy.usernameOptional}
              placeholder={copy.usernameOptional}
              autoComplete="nickname"
              textAlign="center"
              value={userName}
              onChange={(event) => setUserName(event.target.value)}
            />
            {secretKeyWarning}
            <Button
              type="submit"
              colorScheme={colorScheme}
              isDisabled={isDisabled}
              isLoading={isCreatingAccount}
            >
              {copy.create}
            </Button>
            {errorMessage ? (
              <Text role="alert" color="red.500" fontSize="sm">
                {errorMessage}
              </Text>
            ) : null}
          </VStack>
          <SignupInviteCode invite={inviteCode} userLanguage={userLanguage} />
        </ModalBody>
      </ModalContent>
    </Modal>
  );
}
