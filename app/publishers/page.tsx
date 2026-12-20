import { listPublishers } from "@/lib/database/store";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatRelativeTime } from "@/lib/utils";
import { AddPublisherForm } from "./AddPublisherForm";
import { PublisherToggle } from "./PublisherToggle";

export const dynamic = "force-dynamic";

export default async function PublishersPage() {
  const publishers = await listPublishers();

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-4 lg:p-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-navy-900 dark:text-white">Publishers</h1>
          <p className="text-sm text-navy-500 dark:text-navy-400">
            Manage which sources TruthLens AI monitors for new content.
          </p>
        </div>
        <AddPublisherForm />
      </div>

      {publishers.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-navy-200 p-12 text-center dark:border-navy-700">
          <p className="font-medium text-navy-700 dark:text-navy-200">No publishers configured yet</p>
        </div>
      ) : (
        <Card className="overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-navy-50 text-left text-xs uppercase tracking-wide text-navy-400 dark:bg-navy-800">
              <tr>
                <th className="px-4 py-3">Publisher</th>
                <th className="px-4 py-3">Source</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Last Checked</th>
                <th className="px-4 py-3">Articles Detected</th>
                <th className="px-4 py-3">Success Rate</th>
                <th className="px-4 py-3 text-right">Active</th>
              </tr>
            </thead>
            <tbody>
              {publishers.map((p) => (
                <tr key={p.id} className="border-t border-navy-100 dark:border-navy-800">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={p.logo} alt="" className="h-6 w-6 rounded object-contain" onError={(e) => ((e.target as HTMLImageElement).style.display = "none")} />
                      <div>
                        <div className="font-medium text-navy-900 dark:text-white">{p.name}</div>
                        <div className="text-xs text-navy-400">{p.category}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant="outline">{p.api_source}</Badge>
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant={p.status === "healthy" ? "positive" : p.status === "degraded" ? "warning" : "negative"}>
                      {p.status ?? "unknown"}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-navy-500 dark:text-navy-400">
                    {p.last_checked_at ? formatRelativeTime(p.last_checked_at) : "—"}
                  </td>
                  <td className="px-4 py-3">{p.articles_detected ?? 0}</td>
                  <td className="px-4 py-3">{p.processing_success_rate ?? 0}%</td>
                  <td className="px-4 py-3 text-right">
                    <PublisherToggle id={p.id} active={p.active} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </div>
  );
}
