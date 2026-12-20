import { sendVerificationNotification } from "@/services/notifications/email/emailService";
import type { AppUser, FullStory } from "@/types";

/**
 * Sends an ad-hoc "important story" or "verification updated" notification,
 * distinct from the scheduled daily digest (see dailyDigestJob.ts). Wired to
 * email today; extending to WhatsApp is a one-line addition using
 * services/notifications/whatsapp/whatsappService.ts, matching the
 * NotificationProvider abstraction.
 */
export async function notifyVerificationUpdate(user: AppUser, story: FullStory) {
  const result = await sendVerificationNotification(user, story);
  return result;
}
