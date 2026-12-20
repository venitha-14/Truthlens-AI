import { NextRequest, NextResponse } from "next/server";
import { sendDigestForUser } from "@/jobs/dailyDigestJob";
import { demoUser } from "@/data/demoData";

/**
 * Sends the digest for the current user right now (manual "Send Digest Now"
 * action). A scheduled version of this same logic should run daily per user
 * at their configured digest_time — see README "Cron/background jobs".
 */
export async function POST(req: NextRequest) {
  const cronSecret = process.env.CRON_SECRET;
  const auth = req.headers.get("authorization");
  const isCron = cronSecret && auth === `Bearer ${cronSecret}`;

  try {
    const { results } = await sendDigestForUser(demoUser.id, {
      whatsappNumber: process.env.WHATSAPP_TEST_RECIPIENT,
    });
    return NextResponse.json({ results, triggeredBy: isCron ? "cron" : "manual" });
  } catch (err) {
    console.error("[POST /api/digest/send] failed", err);
    return NextResponse.json({ error: "Unable to send digest" }, { status: 500 });
  }
}
