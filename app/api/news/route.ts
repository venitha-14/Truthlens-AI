import { NextRequest, NextResponse } from "next/server";
import { listStories } from "@/lib/database/store";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const topic = searchParams.get("topic") || undefined;
  const publisherId = searchParams.get("publisherId") || undefined;
  const search = searchParams.get("q") || undefined;
  const page = Number(searchParams.get("page") || 1);
  const pageSize = Number(searchParams.get("pageSize") || 10);

  try {
    const { stories, total } = await listStories({ topic, publisherId, search, page, pageSize });
    return NextResponse.json({ stories, total, page, pageSize });
  } catch (err) {
    console.error("[GET /api/news] failed", err);
    return NextResponse.json({ error: "Unable to load news" }, { status: 500 });
  }
}
