import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { whatsappProvider } from "@/services/notifications/whatsapp/whatsappService";

const inputSchema = z.object({
  to: z.string().min(6),
  message: z.string().min(1),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = inputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid input" }, { status: 400 });
    }
    const result = await whatsappProvider.send(parsed.data.to, "", parsed.data.message);
    return NextResponse.json({ result });
  } catch (err) {
    console.error("[POST /api/notifications/whatsapp] failed", err);
    return NextResponse.json({ error: "Unable to send WhatsApp message" }, { status: 500 });
  }
}
