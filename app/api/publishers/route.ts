import { NextRequest, NextResponse } from "next/server";
import { listPublishers, addPublisher } from "@/lib/database/store";
import { publisherInputSchema } from "@/lib/validation/schemas";

export async function GET() {
  try {
    const publishers = await listPublishers();
    return NextResponse.json({ publishers });
  } catch (err) {
    console.error("[GET /api/publishers] failed", err);
    return NextResponse.json({ error: "Unable to load publishers" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = publisherInputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid publisher data", details: parsed.error.flatten() }, { status: 400 });
    }

    const publisher = await addPublisher({
      name: parsed.data.name,
      logo: `https://logo.clearbit.com/${new URL(parsed.data.website).hostname}`,
      website: parsed.data.website,
      api_source: parsed.data.api_source,
      category: parsed.data.category,
      credibility_metadata: {},
      active: parsed.data.active,
      status: "healthy",
      last_checked_at: new Date().toISOString(),
      articles_detected: 0,
      processing_success_rate: 0,
    });

    return NextResponse.json({ publisher }, { status: 201 });
  } catch (err) {
    console.error("[POST /api/publishers] failed", err);
    return NextResponse.json({ error: "Unable to add publisher" }, { status: 500 });
  }
}
