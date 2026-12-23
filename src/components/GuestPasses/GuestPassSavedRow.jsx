/* eslint-disable react/prop-types */
import { LuGift } from "react-icons/lu";
import { canStillEarn } from "../../utils/invitePassModel.js";
import GuestPassInfoRow from "./GuestPassInfoRow.jsx";

// A subscriber's own free days, waiting until their subscription ends.
export default function GuestPassSavedRow({ status, t }) {
  if (!status.savedDays) return null;
  return (
    <GuestPassInfoRow
      icon={LuGift}
      color="#2f855a"
      title={t("savedTitle", { days: status.savedDays })}
      body={
        canStillEarn(status)
          ? `${t("savedWhen")} ${t("savedMore")}`
          : t("savedWhen")
      }
    />
  );
}
