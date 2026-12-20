import { listPublishers } from "@/lib/database/store";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AddPublisherForm } from "@/app/publishers/AddPublisherForm";
import { PublisherToggle } from "@/app/publishers/PublisherToggle";

export const dynamic = "force-dynamic";

export default async function AdminPublishersPage() {
  const publishers = await listPublishers();

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-4 lg:p-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-navy-900 dark:text-white">Manage Publishers</h1>
          <p className="text-sm text-navy-500 dark:text-navy-400">Admin controls for ingestion sources.</p>
        </div>
        <AddPublisherForm />
      </div>

      <Card className="overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-navy-50 text-left text-xs uppercase tracking-wide text-navy-400 dark:bg-navy-800">
            <tr>
              <th className="px-4 py-3">Publisher</th>
              <th className="px-4 py-3">Source</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Active</th>
            </tr>
          </thead>
          <tbody>
            {publishers.map((p) => (
              <tr key={p.id} className="border-t border-navy-100 dark:border-navy-800">
                <td className="px-4 py-3 font-medium text-navy-900 dark:text-white">{p.name}</td>
                <td className="px-4 py-3">
                  <Badge variant="outline">{p.api_source}</Badge>
                </td>
                <td className="px-4 py-3">
                  <Badge variant={p.status === "healthy" ? "positive" : p.status === "degraded" ? "warning" : "negative"}>
                    {p.status ?? "unknown"}
                  </Badge>
                </td>
                <td className="px-4 py-3 text-right">
                  <PublisherToggle id={p.id} active={p.active} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
