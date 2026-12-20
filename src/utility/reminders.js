import { doc, updateDoc } from "firebase/firestore";
import { getToken } from "firebase/messaging";
import { database, messaging } from "../database/firebaseResources";

// Daily reminders, the way the classic notifications page turns them on:
// ask the browser, then save this device's push token on the account.

const VAPID_KEY =
  "BPLqRrVM3iUvh90ENNZJbJA3FoRkvMql6iWtC4MJaHzhyz9uRTEitwEax9ot05_b6TPoCVnD-tlQtbeZFn1Z_Bg";

export const remindersSupported = () =>
  Boolean(messaging) && typeof window !== "undefined" && "Notification" in window;

// Resolves to "on", "blocked" or "unsupported".
export async function enableReminders(npub) {
  if (!remindersSupported() || !npub) return "unsupported";
  const permission = await Notification.requestPermission();
  if (permission !== "granted") return "blocked";
  const token = await getToken(messaging, { vapidKey: VAPID_KEY });
  await updateDoc(doc(database, "users", npub), { fcmToken: token });
  return "on";
}
