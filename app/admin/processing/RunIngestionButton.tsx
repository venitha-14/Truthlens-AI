"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, RefreshCcw } from "lucide-react";
import { Button } from "@/components/ui/button";

export function RunIngestionButton() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function handleRun() {
    setLoading(true);
    setMessage(null);
    const res = await fetch("/api/ingestion/run", { method: "POST" });
    const data = await res.json();
    setLoading(false);
    setMessage(
      data.providers?.length
        ? `Detected ${data.detected}, queued ${data.queued} via ${data.providers.join(", ")}`
        : "No news providers configured — nothing to ingest (demo data remains active)."
    );
    router.refresh();
  }

  return (
    <div className="flex items-center gap-3">
      {message && <span className="text-xs text-navy-500 dark:text-navy-400">{message}</span>}
      <Button onClick={handleRun} disabled={loading} variant="gold" size="sm">
        {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCcw className="h-4 w-4" />}
        Run Ingestion
      </Button>
    </div>
  );
}
