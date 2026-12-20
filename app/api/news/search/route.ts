import { NextRequest, NextResponse } from "next/server";
import { listStories } from "@/lib/database/store";

// Searches headlines, topics, publishers, and generated summaries only —
// never the (unstored) full original publisher article text.
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q");

  if (!q || q.trim().length === 0) {
    return NextResponse.json({ stories: [], total: 0 });
  }

  try {
    const { stories, total } = await listStories({ search: q, pageSize: 20 });
    return NextResponse.json({ stories, total });
  } catch (err) {
    console.error("[GET /api/news/search] failed", err);
    return NextResponse.json({ error: "Search temporarily unavailable" }, { status: 500 });
  }
}
