/* eslint-disable react/prop-types */
import { useMemo } from "react";
import { LuHeart, LuTicket } from "react-icons/lu";
import { PASS_CROSS_APP_ENABLED } from "../../utils/invitePassConfig.js";
import { formatPassDate, guestPassCopy } from "./guestPassCopy.js";
import GuestPassAppsRow from "./GuestPassAppsRow.jsx";
import GuestPassInfoRow from "./GuestPassInfoRow.jsx";
import GuestPassModal, { PrimaryButton } from "./GuestPassModal.jsx";

// What a friend's gift leads to.
const ROWS = [
  { key: "friendBonus", icon: LuHeart, color: "#0284c7" },
  { key: "friendPasses", icon: LuTicket, color: "purple.500" },
];

// The first thing an invited friend sees after creating the account.
export default function GuestPassWelcomeCard({
  onClose,
  userLanguage,
  status,
  art,
  showBothApps = PASS_CROSS_APP_ENABLED,
}) {
  const t = useMemo(
    () => guestPassCopy(userLanguage, status),
    [status, userLanguage],
  );
  return (
    <GuestPassModal
      onClose={onClose}
      title={t("welcomeTitle")}
      subtitle={t("passUntil", {
        date: formatPassDate(userLanguage, status.freeAccessUntilMs),
      })}
      footer={
        <PrimaryButton onClick={onClose}>
          {t("thanksLabel")}
        </PrimaryButton>
      }
      art={art}
    >
      {ROWS.map(({ key, icon, color }) => (
        <GuestPassInfoRow
          key={key}
          icon={icon}
          color={color}
          title={t(`${key}Title`)}
          body={t(`${key}Body`)}
        />
      ))}
      {showBothApps ? <GuestPassAppsRow t={t} /> : null}
    </GuestPassModal>
  );
}
