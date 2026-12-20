import { listStories, getUserPreferences, getCurrentUser } from "@/lib/database/store";
import { sendDailyDigest } from "@/services/notifications/email/emailService";
import { sendWhatsAppDigest } from "@/services/notifications/whatsapp/whatsappService";
import type { FullStory, NotificationRecord } from "@/types";

/**
 * Builds and sends the daily digest for a single user according to their
 * preferences (topics, story count, channel toggles). In a full multi-user
 * deployment this would iterate every user with daily_digest_enabled=true
 * (paginated query against user_preferences) — the per-user logic below is
 * factored out as `sendDigestForUser` so that loop is a one-line addition.
 */
export async function sendDigestForUser(userId: string, opts?: { preview?: boolean; whatsappNumber?: string }) {
  const [user, prefs] = await Promise.all([getCurrentUser(), getUserPreferences(userId)]);

  const { stories } = await listStories({ pageSize: 50 });

  let filtered = stories.filter((s) =>
    prefs.preferred_topics.length === 0 ? true : prefs.preferred_topics.includes(s.topic)
  );

  if (prefs.bias_filter === "low_only") {
    filtered = filtered.filter((s) => s.bias.overall_bias_score < 25);
  }

  filtered = filtered
    .sort((a, b) => b.transparency.reliability_score - a.transparency.reliability_score)
    .slice(0, prefs.story_count || 6);

  const results: NotificationRecord[] = [];

  if (opts?.preview) {
    return { user, stories: filtered, results: [] as NotificationRecord[] };
  }

  if (prefs.email_enabled) {
    const emailResult = await sendDailyDigest(user, filtered);
    results.push(toRecord(user.id, "digest", "email", emailResult.status));
  }

  if (prefs.whatsapp_enabled && opts?.whatsappNumber) {
    const waResult = await sendWhatsAppDigest(user, opts.whatsappNumber, filtered);
    results.push(toRecord(user.id, "digest", "whatsapp", waResult.status));
  }

  return { user, stories: filtered, results };
}

function toRecord(
  userId: string,
  type: NotificationRecord["notification_type"],
  channel: NotificationRecord["channel"],
  status: "sent" | "failed" | "not_configured"
): NotificationRecord {
  return {
    id: `notif-${crypto.randomUUID().slice(0, 8)}`,
    user_id: userId,
    notification_type: type,
    channel,
    status: status === "not_configured" ? "not_configured" : status,
    sent_at: new Date().toISOString(),
  };
}

if (require.main === module) {
  sendDigestForUser("user-demo-1").then((r) => {
    console.log(`[dailyDigestJob] sent digest with ${r.stories.length} stories, results:`, r.results);
    process.exit(0);
  });
}
