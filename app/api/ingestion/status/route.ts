import { NextResponse } from "next/server";
import { processingStatusLog } from "@/jobs/newsAnalysisJob";
import { getConfiguredProviders, getAllProviders } from "@/services/news/newsProvider";

export async function GET() {
  const configured = getConfiguredProviders().map((p) => p.name);
  const all = getAllProviders().map((p) => p.name);

  const counts: Record<string, number> = {};
  Object.values(processingStatusLog).forEach((s) => {
    counts[s] = (counts[s] || 0) + 1;
  });

  return NextResponse.json({
    configuredProviders: configured,
    allProviders: all,
    queueStatusCounts: counts,
    queueSize: Object.keys(processingStatusLog).length,
  });
}
