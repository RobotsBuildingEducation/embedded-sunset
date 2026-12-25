/* eslint-disable react/prop-types */
import { useId, useRef, useState } from "react";
import {
  Box,
  Button,
  Collapse,
  FormControl,
  FormErrorMessage,
  FormLabel,
  Input,
  Stack,
} from "@chakra-ui/react";
import { LuChevronDown, LuTicket } from "react-icons/lu";
import useInviteCodeField from "../../hooks/useInviteCodeField.js";
import { PrimaryButton } from "./GuestPassModal.jsx";

export default function InviteCodeForm({
  t,
  onRedeem,
  onRedeemed,
  submitLabel = t("codeSubmit"),
}) {
  const panelId = useId();
  const boxRef = useRef(null);
  const [isOpen, setIsOpen] = useState(false);
  const { value, change, errorKey, isSaving, submit } = useInviteCodeField({
    onRedeem,
    onRedeemed,
  });

  return (
    <Box ref={boxRef} textAlign="left">
      <Button
        type="button"
        variant="ghost"
        w="100%"
        leftIcon={<LuTicket />}
        rightIcon={
          <Box
            as={LuChevronDown}
            transition="transform 0.2s"
            transform={isOpen ? "rotate(180deg)" : undefined}
          />
        }
        aria-expanded={isOpen}
        aria-controls={panelId}
        onClick={() => setIsOpen((open) => !open)}
      >
        {t("codeToggle")}
      </Button>
      <Collapse
        id={panelId}
        in={isOpen}
        animateOpacity
        unmountOnExit
        onAnimationComplete={() =>
          isOpen &&
          boxRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" })
        }
      >
        <Box as="form" onSubmit={submit} noValidate pt={3} px={1} pb={2}>
          <FormControl isInvalid={Boolean(errorKey)}>
            <FormLabel fontSize="sm">{t("codeLabel")}</FormLabel>
            <Stack direction={{ base: "column", sm: "row" }} spacing={3}>
              <Input
                value={value}
                onChange={change}
                placeholder="XXX-XXXX-XXXX"
                autoComplete="off"
                autoCapitalize="characters"
                autoCorrect="off"
                spellCheck={false}
                enterKeyHint="go"
                fontFamily="mono"
                fontSize="16px"
              />
              <PrimaryButton
                type="submit"
                size="md"
                w="auto"
                flexShrink={0}
                isLoading={isSaving}
              >
                {submitLabel}
              </PrimaryButton>
            </Stack>
            <FormErrorMessage>{errorKey ? t(errorKey) : null}</FormErrorMessage>
          </FormControl>
        </Box>
      </Collapse>
    </Box>
  );
}
