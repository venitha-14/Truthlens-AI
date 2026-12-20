import Link from "next/link";
import { Users, FileSearch, AlertTriangle, Radio, MessageSquareHeart, Activity } from "lucide-react";
import { getKpis, listPublishers, listFeedback } from "@/lib/database/store";
import { processingStatusLog } from "@/jobs/newsAnalysisJob";
import { KpiCard } from "@/components/dashboard/KpiCard";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { hasOpenAIConfig, hasResendConfig, hasWhatsAppConfig, hasNewsApiConfig, hasGNewsConfig, hasSupabaseConfig } from "@/lib/demoMode";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const [kpis, publishers, feedback] = await Promise.all([getKpis(), listPublishers(), listFeedback()]);

  const queueEntries = Object.entries(processingStatusLog).slice(-8).reverse();

  const systemChecks = [
    { name: "Supabase Database", configured: hasSupabaseConfig() },
    { name: "OpenAI (AI Analysis)", configured: hasOpenAIConfig() },
    { name: "Resend (Email)", configured: hasResendConfig() },
    { name: "WhatsApp Cloud API", configured: hasWhatsAppConfig() },
    { name: "NewsAPI", configured: hasNewsApiConfig() },
    { name: "GNews", configured: hasGNewsConfig() },
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-4 lg:p-6">
      <div>
        <h1 className="text-2xl font-bold text-navy-900 dark:text-white">Admin Dashboard</h1>
        <p className="text-sm text-navy-500 dark:text-navy-400">System health, processing queue, and platform analytics.</p>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        <KpiCard label="Total Users" value={128} icon={Users} />
        <KpiCard label="Articles Processed" value={kpis.articles_analyzed} icon={FileSearch} />
        <KpiCard label="Processing Failures" value={Object.values(processingStatusLog).filter((s) => s === "FAILED").length} icon={AlertTriangle} />
        <KpiCard label="Active Sources" value={publishers.filter((p) => p.active).length} icon={Radio} tone="gold" />
        <KpiCard label="Feedback Entries" value={feedback.length} icon={MessageSquareHeart} />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>System Health</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {systemChecks.map((c) => (
              <div key={c.name} className="flex items-center justify-between text-sm">
                <span className="text-navy-600 dark:text-navy-300">{c.name}</span>
                <Badge variant={c.configured ? "positive" : "outline"}>
                  {c.configured ? "Configured" : "Demo / Mock"}
                </Badge>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-4 w-4" /> Processing Queue
            </CardTitle>
          </CardHeader>
          <CardContent>
            {queueEntries.length === 0 ? (
              <p className="text-sm text-navy-400">No queue activity yet — trigger ingestion from Processing.</p>
            ) : (
              <div className="space-y-2">
                {queueEntries.map(([id, status]) => (
                  <div key={id} className="flex items-center justify-between text-sm">
                    <span className="truncate text-navy-600 dark:text-navy-300">{id}</span>
                    <Badge variant={status === "FAILED" ? "negative" : status === "VERIFIED" ? "positive" : "outline"}>{status}</Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="flex flex-wrap gap-3 text-sm">
        <Link href="/admin/publishers" className="font-medium text-navy-600 hover:underline dark:text-gold-300">
          Manage Publishers →
        </Link>
        <Link href="/admin/processing" className="font-medium text-navy-600 hover:underline dark:text-gold-300">
          Processing Queue →
        </Link>
        <Link href="/admin/analytics" className="font-medium text-navy-600 hover:underline dark:text-gold-300">
          Analytics →
        </Link>
        <Link href="/admin/feedback" className="font-medium text-navy-600 hover:underline dark:text-gold-300">
          Feedback →
        </Link>
      </div>
    </div>
  );
}
