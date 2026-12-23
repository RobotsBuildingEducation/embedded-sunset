/* eslint-disable react/prop-types */
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { FiCheck, FiChevronDown } from "react-icons/fi";
import { LuTicket } from "react-icons/lu";
import useInviteCodeField from "../../hooks/useInviteCodeField.js";
import { emptyPassStatus } from "../../utils/invitePassModel.js";
import { guestPassCopy } from "../GuestPasses/guestPassCopy.js";

// `invite` comes from useSignupInviteCode, once per page: a code added in one
// form shows as added in the others.
export default function LandingInviteCode({ invite, userLanguage, busy }) {
  const id = useId();
  const formRef = useRef(null);
  const [isOpen, setIsOpen] = useState(false);
  const t = useMemo(
    () => guestPassCopy(userLanguage, emptyPassStatus()),
    [userLanguage],
  );
  const { isHidden, isAdded, onRedeem, onRedeemed } = invite;
  const { value, change, errorKey, isSaving, submit } = useInviteCodeField({
    onRedeem,
    onRedeemed,
  });
  useEffect(() => {
    if (!isOpen) return;
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [isOpen]);
  if (isHidden) return null;
  if (isAdded) {
    return (
      <p className="lp-invite-added" role="status">
        <FiCheck aria-hidden="true" />
        {t("codeAdded")}
      </p>
    );
  }
  return (
    <div className="lp-invite">
      <button
        type="button"
        className="lp-invite-line"
        aria-expanded={isOpen}
        aria-controls={`${id}-form`}
        onClick={() => setIsOpen((open) => !open)}
      >
        <LuTicket aria-hidden="true" />
        {t("codeToggle")}
        <FiChevronDown aria-hidden="true" />
      </button>
      {isOpen && (
        <form id={`${id}-form`} ref={formRef} noValidate onSubmit={submit}>
          <label htmlFor={`${id}-input`}>{t("codeLabel")}</label>
          <input
            id={`${id}-input`}
            type="text"
            value={value}
            onChange={change}
            placeholder="XXX-XXXX-XXXX"
            autoComplete="off"
            autoCapitalize="characters"
            autoCorrect="off"
            spellCheck={false}
            enterKeyHint="go"
            aria-invalid={Boolean(errorKey)}
            aria-describedby={errorKey ? `${id}-error` : undefined}
          />
          {errorKey && (
            <p id={`${id}-error`} className="lp-form-error" role="alert">
              {t(errorKey)}
            </p>
          )}
          <button type="submit" className="lp-button" disabled={busy || isSaving}>
            {t("codeAdd")}
          </button>
        </form>
      )}
    </div>
  );
}
