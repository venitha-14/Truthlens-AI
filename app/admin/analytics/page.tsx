import { listStories, getKpis, listPublishers } from "@/lib/database/store";
import {
  ReliabilityDistributionChart,
  BiasDistributionChart,
  PublisherComparisonChart,
} from "@/components/charts/DashboardCharts";
import { KpiCard } from "@/components/dashboard/KpiCard";
import { FileSearch, Cpu, Mail } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AdminAnalyticsPage() {
  const [{ stories }, kpis, publishers] = await Promise.all([
    listStories({ pageSize: 50 }),
    getKpis(),
    listPublishers(),
  ]);

  const reliabilityBands = (() => {
    const bands = { "0-25": 0, "26-50": 0, "51-75": 0, "76-100": 0 };
    stories.forEach((s) => {
      const v = s.transparency.reliability_score;
      if (v <= 25) bands["0-25"]++;
      else if (v <= 50) bands["26-50"]++;
      else if (v <= 75) bands["51-75"]++;
      else bands["76-100"]++;
    });
    return Object.entries(bands).map(([band, count]) => ({ band, count }));
  })();

  const biasBands = (() => {
    let low = 0,
      moderate = 0,
      high = 0;
    stories.forEach((s) => {
      const v = s.bias.overall_bias_score;
      if (v < 25) low++;
      else if (v < 55) moderate++;
      else high++;
    });
    return [
      { name: "Low", value: low },
      { name: "Moderate", value: moderate },
      { name: "High", value: high },
    ];
  })();

  const publisherComparison = publishers.slice(0, 6).map((p) => {
    const matching = stories.filter((s) => s.publisher.name === p.name);
    const reliability = matching.length
      ? Math.round(matching.reduce((a, s) => a + s.transparency.reliability_score, 0) / matching.length)
      : 0;
    const bias = matching.length
      ? Math.round(matching.reduce((a, s) => a + s.bias.overall_bias_score, 0) / matching.length)
      : 0;
    return { publisher: p.name, reliability, bias };
  });

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-4 lg:p-6">
      <div>
        <h1 className="text-2xl font-bold text-navy-900 dark:text-white">Platform Analytics</h1>
        <p className="text-sm text-navy-500 dark:text-navy-400">AI API usage, processing volume, and delivery statistics.</p>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
        <KpiCard label="Articles Processed" value={kpis.articles_analyzed} icon={FileSearch} />
        <KpiCard label="AI Calls (est.)" value={kpis.articles_analyzed * 5} icon={Cpu} />
        <KpiCard label="Digests Sent" value={kpis.digests_sent} icon={Mail} tone="gold" />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <ReliabilityDistributionChart data={reliabilityBands} />
        <BiasDistributionChart data={biasBands} />
      </div>

      <PublisherComparisonChart data={publisherComparison} />
    </div>
  );
}
