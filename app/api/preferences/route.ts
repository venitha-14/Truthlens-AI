import { NextRequest, NextResponse } from "next/server";
import { preferencesInputSchema } from "@/lib/validation/schemas";
import { getCurrentUser, updateUserPreferences } from "@/lib/database/store";

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = preferencesInputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid preferences", details: parsed.error.flatten() }, { status: 400 });
    }

    const user = await getCurrentUser();
    const prefs = await updateUserPreferences(user.id, parsed.data);
    return NextResponse.json({ preferences: prefs });
  } catch (err) {
    console.error("[PATCH /api/preferences] failed", err);
    return NextResponse.json({ error: "Unable to update preferences" }, { status: 500 });
  }
}
