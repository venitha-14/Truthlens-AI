"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/form";
import { cn } from "@/lib/utils";
import type { UserPreferences } from "@/types";

const biasOptions: Array<{ value: UserPreferences["bias_filter"]; label: string; description: string }> = [
  { value: "all", label: "Show all stories", description: "No bias-based filtering." },
  { value: "low_only", label: "Low bias only", description: "Only include stories with low detected bias." },
  { value: "warn_moderate_high", label: "Warn on moderate/high bias", description: "Show everything, but flag moderate/high bias stories." },
];

export function TopicsForm({ prefs, allTopics }: { prefs: UserPreferences; allTopics: string[] }) {
  const [topics, setTopics] = useState<string[]>(prefs.preferred_topics);
  const [biasFilter, setBiasFilter] = useState(prefs.bias_filter);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  function toggleTopic(t: string) {
    setTopics((prev) => (prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]));
  }

  async function handleSave() {
    setSaving(true);
    setSaved(false);
    await fetch("/api/preferences", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...prefs, preferred_topics: topics, bias_filter: biasFilter }),
    });
    setSaving(false);
    setSaved(true);
  }

  return (
    <div className="max-w-lg space-y-6">
      <div>
        <Label>Preferred topics</Label>
        <p className="mb-3 text-xs text-navy-400">Used to personalize your feed and daily digest.</p>
        <div className="flex flex-wrap gap-2">
          {allTopics.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => toggleTopic(t)}
              className={cn(
                "rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
                topics.includes(t)
                  ? "border-navy-800 bg-navy-800 text-white dark:border-gold-400 dark:bg-gold-400 dark:text-navy-900"
                  : "border-navy-200 text-navy-600 hover:bg-navy-50 dark:border-navy-700 dark:text-navy-300 dark:hover:bg-navy-800"
              )}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      <div>
        <Label>Bias preferences</Label>
        <div className="mt-2 space-y-2">
          {biasOptions.map((opt) => (
            <label
              key={opt.value}
              className={cn(
                "flex cursor-pointer items-start gap-3 rounded-xl border p-3",
                biasFilter === opt.value ? "border-navy-800 dark:border-gold-400" : "border-navy-100 dark:border-navy-800"
              )}
            >
              <input
                type="radio"
                name="bias_filter"
                checked={biasFilter === opt.value}
                onChange={() => setBiasFilter(opt.value)}
                className="mt-1"
              />
              <div>
                <div className="text-sm font-medium text-navy-900 dark:text-white">{opt.label}</div>
                <div className="text-xs text-navy-400">{opt.description}</div>
              </div>
            </label>
          ))}
        </div>
      </div>

      <Button onClick={handleSave} disabled={saving}>
        {saving && <Loader2 className="h-4 w-4 animate-spin" />}
        Save preferences
      </Button>
      {saved && <p className="text-sm text-emerald-600">Preferences saved.</p>}
    </div>
  );
}
