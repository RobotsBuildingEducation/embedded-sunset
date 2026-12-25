/* eslint-disable react/prop-types */
import { useRef } from "react";
import {
  Box,
  Button,
  Modal,
  ModalBody,
  ModalContent,
  ModalFooter,
  ModalOverlay,
  Text,
  VStack,
} from "@chakra-ui/react";
import {
  nativeModalMotionProps,
  nativeOverlayMotionProps,
} from "../../utility/modalMotion";
import { GuestPassFan } from "./GuestPassTicket.jsx";

// Guest Passes are always purple, the same on header and button.
const PRIMARY = "purple.500";

export function PrimaryButton(props) {
  return (
    <Button
      type="button"
      size="lg"
      w="100%"
      bg={PRIMARY}
      color="white"
      _hover={{ bg: "purple.600", _disabled: { bg: PRIMARY } }}
      _active={{ bg: "purple.700" }}
      {...props}
    />
  );
}

// Shared shell for every Guest Pass card: three passes on a flat header.
export default function GuestPassModal({
  onClose,
  title,
  subtitle,
  art,
  footer,
  footerBottom = 4,
  children,
}) {
  const dialogRef = useRef(null);
  return (
    <Modal
      isOpen
      onClose={onClose}
      isCentered
      initialFocusRef={dialogRef}
      motionPreset="none"
      returnFocusOnClose={false}
      scrollBehavior="inside"
    >
      <ModalOverlay motionProps={nativeOverlayMotionProps} />
      <ModalContent
        ref={dialogRef}
        motionProps={nativeModalMotionProps}
        aria-label={title}
        bg="appSurface"
        borderRadius="28px"
        overflow="hidden"
        w="calc(100% - 24px)"
        maxW="440px"
        maxH="calc(100dvh - 24px)"
        my="12px"
      >
        <Box
          flexShrink={0}
          px={6}
          py={5}
          color="white"
          textAlign="center"
          bg={PRIMARY}
          sx={{ "@media (max-height: 860px)": { paddingBlock: "14px" } }}
        >
          {/* Small screens shrink the picture; the shortest drop it. */}
          <Box
            sx={{
              "@media (max-height: 860px)": {
                transform: "scale(0.85)",
                transformOrigin: "50% 0",
                marginBottom: "-23px",
              },
              "@media (max-height: 700px)": {
                transform: "scale(0.7)",
                transformOrigin: "50% 0",
                marginBottom: "-46px",
              },
              "@media (max-height: 600px)": { display: "none" },
            }}
          >
            <GuestPassFan {...art} />
          </Box>
          <Text
            as="h2"
            mt={3}
            fontSize={{ base: "xl", sm: "2xl" }}
            fontWeight="black"
            lineHeight="1.2"
            sx={{ textWrap: "balance" }}
          >
            {title}
          </Text>
          {subtitle ? (
            <Text
              mt={2}
              fontSize="md"
              lineHeight="1.4"
              fontWeight="semibold"
              sx={{ textWrap: "pretty" }}
            >
              {subtitle}
            </Text>
          ) : null}
        </Box>
        <ModalBody px={6} pt={5} pb={2}>
          <VStack align="stretch" spacing={3}>
            {children}
          </VStack>
        </ModalBody>
        {/* Always in reach, however long the text above gets. */}
        <ModalFooter flexShrink={0} px={6} pt={2} pb={footerBottom}>
          {footer}
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}
