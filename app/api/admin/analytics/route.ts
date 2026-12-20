import { NextResponse } from "next/server";
import { getKpis, listStories, listPublishers, listFeedback } from "@/lib/database/store";
import { processingStatusLog } from "@/jobs/newsAnalysisJob";

export async function GET() {
  try {
    const [kpis, { stories }, publishers, feedback] = await Promise.all([
      getKpis(),
      listStories({ pageSize: 50 }),
      listPublishers(),
      listFeedback(),
    ]);

    const avgReliability = stories.length
      ? Math.round(stories.reduce((a, s) => a + s.transparency.reliability_score, 0) / stories.length)
      : 0;
    const avgBias = stories.length
      ? Math.round(stories.reduce((a, s) => a + s.bias.overall_bias_score, 0) / stories.length)
      : 0;

    const failures = Object.values(processingStatusLog).filter((s) => s === "FAILED").length;

    return NextResponse.json({
      kpis,
      avgReliability,
      avgBias,
      activePublishers: publishers.filter((p) => p.active).length,
      totalPublishers: publishers.length,
      feedbackCount: feedback.length,
      processingFailures: failures,
    });
  } catch (err) {
    console.error("[GET /api/admin/analytics] failed", err);
    return NextResponse.json({ error: "Unable to load analytics" }, { status: 500 });
  }
}
