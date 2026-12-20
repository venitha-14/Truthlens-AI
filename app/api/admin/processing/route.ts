import { NextRequest, NextResponse } from "next/server";
import { processingStatusLog, drainQueue } from "@/jobs/newsAnalysisJob";

export async function GET() {
  return NextResponse.json({ queue: processingStatusLog });
}

/** Retries processing for anything still queued (drains the dev queue again). */
export async function POST(_req: NextRequest) {
  try {
    const processed = await drainQueue();
    return NextResponse.json({ processedCount: processed.length });
  } catch (err) {
    console.error("[POST /api/admin/processing] failed", err);
    return NextResponse.json({ error: "Retry failed" }, { status: 500 });
  }
}
