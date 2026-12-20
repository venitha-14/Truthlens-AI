"use client";

import { useEffect, useState } from "react";
import { Loader2, Mail, MessageCircle, Send } from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { biasTone, reliabilityTone, scoreLabel } from "@/lib/utils";
import type { FullStory } from "@/types";

export default function DigestPage() {
  const [stories, setStories] = useState<FullStory[]>([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [results, setResults] = useState<Array<{ channel: string; status: string }>>([]);

  useEffect(() => {
    fetch("/api/digest/preview")
      .then((r) => r.json())
      .then((data) => setStories(data.stories || []))
      .finally(() => setLoading(false));
  }, []);

  async function handleSend() {
    setSending(true);
    setResults([]);
    const res = await fetch("/api/digest/send", { method: "POST" });
    const data = await res.json();
    setResults(data.results || []);
    setSending(false);
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6 p-4 lg:p-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-navy-900 dark:text-white">Daily Digest</h1>
          <p className="text-sm text-navy-500 dark:text-navy-400">
            Preview today&apos;s briefing before it goes out, or send it now.
          </p>
        </div>
        <Button onClick={handleSend} disabled={sending} variant="gold">
          {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
          Send Digest Now
        </Button>
      </div>

      {results.length > 0 && (
        <Card className="p-4">
          <div className="flex flex-wrap gap-2">
            {results.map((r, i) => (
              <Badge key={i} variant={r.status === "sent" ? "positive" : r.status === "not_configured" ? "warning" : "negative"}>
                {r.channel === "email" ? <Mail className="h-3 w-3" /> : <MessageCircle className="h-3 w-3" />}
                {r.channel}: {r.status.replace("_", " ")}
              </Badge>
            ))}
          </div>
        </Card>
      )}

      <Card className="overflow-hidden bg-navy-900 text-white">
        <div className="border-b border-navy-800 p-5">
          <div className="text-xs font-semibold uppercase tracking-widest text-gold-400">TruthLens AI</div>
          <div className="text-lg font-bold">Daily News Briefing</div>
        </div>
        <CardContent className="space-y-4 p-5">
          {loading ? (
            <div className="flex items-center gap-2 text-navy-300">
              <Loader2 className="h-4 w-4 animate-spin" /> Building preview…
            </div>
          ) : stories.length === 0 ? (
            <p className="text-sm text-navy-300">No digest history yet — nothing matches your current topic preferences.</p>
          ) : (
            stories.map((s, i) => (
              <div key={s.id} className="border-b border-navy-800 pb-4 last:border-0 last:pb-0">
                <div className="text-sm font-semibold text-white">
                  {i + 1}. {s.title}
                </div>
                <p className="mt-1 text-sm text-navy-300">{s.summary.short_summary}</p>
                <div className="mt-2 flex gap-2 text-xs">
                  <Badge variant={reliabilityTone(s.transparency.reliability_score) === "positive" ? "positive" : "warning"}>
                    Reliability {s.transparency.reliability_score}%
                  </Badge>
                  <Badge variant={biasTone(s.bias.overall_bias_score) === "positive" ? "positive" : "warning"}>
                    Bias: {scoreLabel(s.bias.overall_bias_score)}
                  </Badge>
                </div>
              </div>
            ))
          )}
          <p className="pt-2 text-[11px] text-navy-500">
            View full analysis in TruthLens AI. AI-generated verification is
            assistive analysis, not an absolute determination of truth.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
