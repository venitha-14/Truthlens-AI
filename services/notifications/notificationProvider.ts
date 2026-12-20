export interface NotificationResult {
  channel: "email" | "whatsapp";
  status: "sent" | "failed" | "not_configured";
  detail: string;
}

/**
 * NotificationProvider abstraction
 *   ├── EmailProvider    (services/notifications/email)
 *   └── WhatsAppProvider (services/notifications/whatsapp)
 *
 * Both providers implement this shared shape so jobs/dailyDigestJob.ts and
 * jobs/notificationJob.ts can fan out to either/both channels uniformly.
 */
export interface NotificationProvider {
  channel: "email" | "whatsapp";
  isConfigured(): boolean;
  send(to: string, subject: string, body: string): Promise<NotificationResult>;
}
