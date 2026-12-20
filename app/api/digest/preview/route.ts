import { NextResponse } from "next/server";
import { sendDigestForUser } from "@/jobs/dailyDigestJob";
import { demoUser } from "@/data/demoData";

export async function GET() {
  try {
    const { stories } = await sendDigestForUser(demoUser.id, { preview: true });
    return NextResponse.json({ stories });
  } catch (err) {
    console.error("[GET /api/digest/preview] failed", err);
    return NextResponse.json({ error: "Unable to build digest preview" }, { status: 500 });
  }
}
