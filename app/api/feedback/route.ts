import { NextRequest, NextResponse } from "next/server";
import { feedbackInputSchema } from "@/lib/validation/schemas";
import { submitFeedback, getCurrentUser } from "@/lib/database/store";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = feedbackInputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid feedback", details: parsed.error.flatten() }, { status: 400 });
    }

    const user = await getCurrentUser();
    const entry = await submitFeedback({
      user_id: user.id,
      rating: parsed.data.rating,
      category: parsed.data.category,
      message: parsed.data.message,
      suggestion: parsed.data.suggestion,
    });

    return NextResponse.json({ feedback: entry }, { status: 201 });
  } catch (err) {
    console.error("[POST /api/feedback] failed", err);
    return NextResponse.json({ error: "Unable to submit feedback" }, { status: 500 });
  }
}
