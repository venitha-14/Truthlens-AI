import { NextRequest, NextResponse } from "next/server";
import { getStoryById } from "@/lib/database/store";
import { runNewsAnalysisAgent } from "@/services/ai/newsAnalysisAgent";

/**
 * Re-runs the NewsAnalysisAgent pipeline for an existing story (e.g. an
 * admin "Retry failed analysis" action). Uses the story's own summary/title
 * as the reprocessing input, since the platform does not retain full
 * article bodies.
 */
export async function POST(_req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const story = await getStoryById(params.id);
    if (!story) {
      return NextResponse.json({ error: "Story not found" }, { status: 404 });
    }

    const result = await runNewsAnalysisAgent({
      newsItemId: story.id,
      title: story.title,
      contentSnippet: story.summary.summary,
    });

    return NextResponse.json({ result });
  } catch (err) {
    console.error("[POST /api/analyze/[id]] failed", err);
    return NextResponse.json(
      { error: "AI analysis temporarily unavailable. This story will be reprocessed automatically." },
      { status: 503 }
    );
  }
}
