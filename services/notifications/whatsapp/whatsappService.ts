import { hasWhatsAppConfig } from "@/lib/demoMode";
import type { NotificationProvider, NotificationResult } from "../notificationProvider";
import type { FullStory, AppUser } from "@/types";

class MetaWhatsAppProvider implements NotificationProvider {
  channel: "whatsapp" = "whatsapp";

  isConfigured(): boolean {
    return hasWhatsAppConfig();
  }

  async send(to: string, _subject: string, body: string): Promise<NotificationResult> {
    if (!this.isConfigured()) {
      console.log(`[whatsappService:DEV MODE] Would send WhatsApp message to ${to}: "${body.slice(0, 80)}..."`);
      return {
        channel: "whatsapp",
        status: "not_configured",
        detail: "WhatsApp integration not configured",
      };
    }

    try {
      const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;
      const res = await fetch(
        `https://graph.facebook.com/v20.0/${phoneNumberId}/messages`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${process.env.WHATSAPP_ACCESS_TOKEN}`,
            "Content-Type": "application/json",
          },
          // NOTE: production use requires a pre-approved message template
          // per WhatsApp Business policy; this uses a free-form text body,
          // which only works within an open 24h customer service window.
          body: JSON.stringify({
            messaging_product: "whatsapp",
            to,
            type: "text",
            text: { body },
          }),
        }
      );

      if (!res.ok) {
        const errText = await res.text();
        console.error("[whatsappService] Meta API error", errText);
        return { channel: "whatsapp", status: "failed", detail: errText.slice(0, 200) };
      }
      return { channel: "whatsapp", status: "sent", detail: `Sent to ${to}` };
    } catch (err) {
      console.error("[whatsappService] send failed", err);
      return { channel: "whatsapp", status: "failed", detail: "Unexpected error sending WhatsApp message" };
    }
  }
}

const provider = new MetaWhatsAppProvider();

export async function sendWhatsAppDigest(user: AppUser, phoneNumber: string, stories: FullStory[]) {
  const lines = stories
    .slice(0, 5)
    .map((s, i) => `${i + 1}. ${s.title}\n   Reliability: ${s.transparency.reliability_score}% · Bias: ${s.bias.overall_bias_score < 25 ? "Low" : s.bias.overall_bias_score < 55 ? "Moderate" : "High"}`)
    .join("\n\n");

  const body = `*TruthLens AI — Daily Briefing*\nHi ${user.name}, here are today's top verified stories:\n\n${lines}\n\nView full analysis: ${process.env.NEXT_PUBLIC_APP_URL || ""}/dashboard`;

  return provider.send(phoneNumber, "TruthLens AI Digest", body);
}

export { provider as whatsappProvider };
