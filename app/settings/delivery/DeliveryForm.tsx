"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { Switch, Input, Label, Select } from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import type { UserPreferences } from "@/types";

export function DeliveryForm({ prefs }: { prefs: UserPreferences }) {
  const [form, setForm] = useState(prefs);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  async function handleSave() {
    setSaving(true);
    setSaved(false);
    await fetch("/api/preferences", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setSaving(false);
    setSaved(true);
  }

  return (
    <div className="max-w-md space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <Label>Daily digest</Label>
          <p className="text-xs text-navy-400">Receive a daily briefing of your top stories.</p>
        </div>
        <Switch checked={form.daily_digest_enabled} onCheckedChange={(v) => setForm({ ...form, daily_digest_enabled: v })} />
      </div>

      <div className="flex items-center justify-between">
        <div>
          <Label>Email delivery</Label>
          <p className="text-xs text-navy-400">Send digest via email (Resend).</p>
        </div>
        <Switch checked={form.email_enabled} onCheckedChange={(v) => setForm({ ...form, email_enabled: v })} />
      </div>

      <div className="flex items-center justify-between">
        <div>
          <Label>WhatsApp delivery</Label>
          <p className="text-xs text-navy-400">Send digest via WhatsApp (Meta Cloud API).</p>
        </div>
        <Switch checked={form.whatsapp_enabled} onCheckedChange={(v) => setForm({ ...form, whatsapp_enabled: v })} />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1">
          <Label>Digest time</Label>
          <Input type="time" value={form.digest_time} onChange={(e) => setForm({ ...form, digest_time: e.target.value })} />
        </div>
        <div className="space-y-1">
          <Label>Stories per digest</Label>
          <Select
            value={String(form.story_count)}
            onChange={(e) => setForm({ ...form, story_count: Number(e.target.value) })}
          >
            {[3, 5, 6, 8, 10, 15].map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </Select>
        </div>
      </div>

      <Button onClick={handleSave} disabled={saving}>
        {saving && <Loader2 className="h-4 w-4 animate-spin" />}
        Save delivery settings
      </Button>
      {saved && <p className="text-sm text-emerald-600">Preferences saved.</p>}
    </div>
  );
}
