import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { runNewsAnalysisAgent } from "@/services/ai/newsAnalysisAgent";

const inputSchema = z.object({
  title: z.string().min(3),
  contentSnippet: z.string().min(3),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = inputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid input", details: parsed.error.flatten() }, { status: 400 });
    }

    const result = await runNewsAnalysisAgent({
      newsItemId: `manual-${crypto.randomUUID().slice(0, 8)}`,
      title: parsed.data.title,
      contentSnippet: parsed.data.contentSnippet,
    });

    return NextResponse.json({ result });
  } catch (err) {
    console.error("[POST /api/analyze] failed", err);
    return NextResponse.json({ error: "AI analysis temporarily unavailable" }, { status: 503 });
  }
}
