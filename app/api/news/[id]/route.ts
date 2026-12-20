import { NextRequest, NextResponse } from "next/server";
import { getStoryById } from "@/lib/database/store";

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const story = await getStoryById(params.id);
    if (!story) {
      return NextResponse.json({ error: "Story not found" }, { status: 404 });
    }
    return NextResponse.json({ story });
  } catch (err) {
    console.error("[GET /api/news/[id]] failed", err);
    return NextResponse.json({ error: "Unable to load story" }, { status: 500 });
  }
}
