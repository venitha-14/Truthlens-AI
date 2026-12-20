import { hasResendConfig } from "@/lib/demoMode";
import type { NotificationProvider, NotificationResult } from "../notificationProvider";
import type { FullStory, AppUser } from "@/types";

class ResendEmailProvider implements NotificationProvider {
  channel: "email" = "email";

  isConfigured(): boolean {
    return hasResendConfig();
  }

  async send(to: string, subject: string, html: string): Promise<NotificationResult> {
    if (!this.isConfigured()) {
      return devLog(to, subject, html);
    }
    try {
      const { Resend } = await import("resend");
      const resend = new Resend(process.env.RESEND_API_KEY);
      const { error } = await resend.emails.send({
        from: process.env.EMAIL_FROM!,
        to,
        subject,
        html,
      });
      if (error) {
        console.error("[emailService] Resend returned an error", error);
        return { channel: "email", status: "failed", detail: String(error.message || error) };
      }
      return { channel: "email", status: "sent", detail: `Sent to ${to}` };
    } catch (err) {
      console.error("[emailService] send failed", err);
      return { channel: "email", status: "failed", detail: "Unexpected error sending email" };
    }
  }
}

function devLog(to: string, subject: string, html: string): NotificationResult {
  console.log(`\n[emailService:DEV MODE] Would send email\n  To: ${to}\n  Subject: ${subject}\n  (RESEND_API_KEY not configured — email not actually sent)\n`);
  return { channel: "email", status: "not_configured", detail: "Resend not configured; logged instead of sent." };
}

const provider = new ResendEmailProvider();

export async function sendWelcomeEmail(user: AppUser) {
  return provider.send(
    user.email,
    "Welcome to TruthLens AI",
    `<p>Hi ${escapeHtml(user.name)},</p><p>Welcome to TruthLens AI. You can configure your daily digest and topic preferences any time in Settings.</p>`
  );
}

export async function sendVerificationNotification(user: AppUser, story: FullStory) {
  return provider.send(
    user.email,
    `Verification update: ${story.title}`,
    `<p>A story you may be following has an updated verification status: <strong>${story.claims[0]?.verdict ?? "Reviewed"}</strong>.</p>
     <p><a href="${process.env.NEXT_PUBLIC_APP_URL || ""}/news/${story.id}">View full analysis</a></p>`
  );
}

export async function sendDailyDigest(user: AppUser, stories: FullStory[]) {
  const rows = stories
    .map(
      (s) => `
      <tr>
        <td style="padding:12px 0;border-bottom:1px solid #e5e7eb;">
          <div style="font-weight:600;color:#0c1626;">${escapeHtml(s.title)}</div>
          <div style="color:#475569;font-size:14px;margin:4px 0;">${escapeHtml(s.summary.short_summary)}</div>
          <div style="font-size:12px;color:#64748b;">Reliability: ${s.transparency.reliability_score}% · Bias: ${s.bias.overall_bias_score < 25 ? "Low" : s.bias.overall_bias_score < 55 ? "Moderate" : "High"}</div>
        </td>
      </tr>`
    )
    .join("");

  const html = `
    <div style="font-family:Inter,Arial,sans-serif;max-width:560px;margin:0 auto;">
      <h2 style="color:#16243f;">TruthLens AI — Daily News Briefing</h2>
      <p style="color:#475569;">Top verified stories for ${escapeHtml(user.name)}</p>
      <table style="width:100%;border-collapse:collapse;">${rows}</table>
      <p style="margin-top:24px;font-size:12px;color:#94a3b8;">
        View full analysis in <a href="${process.env.NEXT_PUBLIC_APP_URL || ""}/dashboard">TruthLens AI</a>.
        AI-generated verification is assistive analysis and not an absolute determination of truth.
      </p>
    </div>`;

  return provider.send(user.email, "Your TruthLens AI Daily Briefing", html);
}

function escapeHtml(input: string) {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

export { provider as emailProvider };
