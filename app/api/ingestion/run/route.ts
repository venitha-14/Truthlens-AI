import { NextRequest, NextResponse } from "next/server";
import { runNewsIngestion } from "@/jobs/newsIngestionJob";
import { drainQueue } from "@/jobs/newsAnalysisJob";

/**
 * Triggers ingestion + processing. Intended to be called either:
 *  - by an admin action in the UI (see app/admin/processing/RunIngestionButton.tsx)
 *  - by a scheduled cron (Vercel Cron / external scheduler) hitting this
 *    route with `Authorization: Bearer <CRON_SECRET>` — see README.
 */
export async function POST(req: NextRequest) {
  const cronSecret = process.env.CRON_SECRET;
  if (cronSecret) {
    const auth = req.headers.get("authorization");
    if (auth !== `Bearer ${cronSecret}`) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
  }

  try {
    const ingestion = await runNewsIngestion();
    const processed = await drainQueue();
    return NextResponse.json({ ...ingestion, processedCount: processed.length });
  } catch (err) {
    console.error("[POST /api/ingestion/run] failed", err);
    return NextResponse.json({ error: "Ingestion run failed" }, { status: 500 });
  }
}
