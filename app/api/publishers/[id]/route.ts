import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { togglePublisher } from "@/lib/database/store";

const patchSchema = z.object({ active: z.boolean() });

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const body = await req.json();
    const parsed = patchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid input" }, { status: 400 });
    }
    await togglePublisher(params.id, parsed.data.active);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[PATCH /api/publishers/[id]] failed", err);
    return NextResponse.json({ error: "Unable to update publisher" }, { status: 500 });
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  try {
    // Soft-delete via deactivation keeps historical news_items.publisher_id
    // references valid; a hard delete would require cascading/foreign-key
    // handling on the news_items table.
    await togglePublisher(params.id, false);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[DELETE /api/publishers/[id]] failed", err);
    return NextResponse.json({ error: "Unable to remove publisher" }, { status: 500 });
  }
}
