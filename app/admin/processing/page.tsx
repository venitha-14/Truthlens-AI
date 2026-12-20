import { processingStatusLog } from "@/jobs/newsAnalysisJob";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { RunIngestionButton } from "./RunIngestionButton";

export const dynamic = "force-dynamic";

export default function AdminProcessingPage() {
  const entries = Object.entries(processingStatusLog).reverse();

  return (
    <div className="mx-auto max-w-5xl space-y-6 p-4 lg:p-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-navy-900 dark:text-white">Processing Queue</h1>
          <p className="text-sm text-navy-500 dark:text-navy-400">
            DETECTED → PROCESSING → ANALYZING → VERIFIED → PUBLISHED / FAILED
          </p>
        </div>
        <RunIngestionButton />
      </div>

      <Card className="overflow-hidden">
        {entries.length === 0 ? (
          <div className="p-10 text-center text-sm text-navy-400">
            No items in the queue. Run ingestion to detect new content, or add
            real news provider API keys in .env.local for live ingestion.
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-navy-50 text-left text-xs uppercase tracking-wide text-navy-400 dark:bg-navy-800">
              <tr>
                <th className="px-4 py-3">External ID</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {entries.map(([id, status]) => (
                <tr key={id} className="border-t border-navy-100 dark:border-navy-800">
                  <td className="max-w-md truncate px-4 py-3 text-navy-600 dark:text-navy-300">{id}</td>
                  <td className="px-4 py-3">
                    <Badge variant={status === "FAILED" ? "negative" : status === "VERIFIED" ? "positive" : "outline"}>{status}</Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>
    </div>
  );
}
