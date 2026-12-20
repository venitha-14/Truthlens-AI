import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { emailProvider } from "@/services/notifications/email/emailService";

const inputSchema = z.object({
  to: z.string().email(),
  subject: z.string().min(1),
  html: z.string().min(1),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = inputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid input" }, { status: 400 });
    }
    const result = await emailProvider.send(parsed.data.to, parsed.data.subject, parsed.data.html);
    return NextResponse.json({ result });
  } catch (err) {
    console.error("[POST /api/notifications/email] failed", err);
    return NextResponse.json({ error: "Unable to send email" }, { status: 500 });
  }
}
