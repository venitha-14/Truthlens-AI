import Link from "next/link";
import { FileSearch, ShieldCheck, AlertTriangle, Scale3d, Radio, Send } from "lucide-react";
import { KpiCard } from "@/components/dashboard/KpiCard";
import { NewsCard } from "@/components/news/NewsCard";
import {
  TrendChart,
  ReliabilityDistributionChart,
  BiasDistributionChart,
  PublisherComparisonChart,
  TopicTrendsChart,
} from "@/components/charts/DashboardCharts";
import { listStories, getKpis, listPublishers } from "@/lib/database/store";
import { isDemoMode } from "@/lib/demoMode";
import { Badge } from "@/components/ui/badge";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const [{ stories }, kpis, publishers] = await Promise.all([
    listStories({ pageSize: 6 }),
    getKpis(),
    listPublishers(),
  ]);

  const trendData = buildTrendData(stories.length, kpis.articles_analyzed);
  const reliabilityBands = buildReliabilityBands(stories);
  const biasBands = buildBiasBands(stories);
  const publisherComparison = buildPublisherComparison(stories, publishers.map((p) => p.name));
  const topicTrends = buildTopicTrends(stories);

  return (
    <div className="mx-auto max-w-7xl space-y-6 p-4 lg:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-navy-900 dark:text-white">Dashboard</h1>
          <p className="text-sm text-navy-500 dark:text-navy-400">
            Real-time overview of news analysis across all monitored publishers.
          </p>
        </div>
        {isDemoMode() && <Badge variant="gold">Demo Mode — using seeded sample data</Badge>}
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        <KpiCard label="Articles Analyzed" value={kpis.articles_analyzed} icon={FileSearch} />
        <KpiCard label="Verified Stories" value={kpis.verified_stories} icon={ShieldCheck} tone="gold" />
        <KpiCard label="Needs Review" value={kpis.needs_review} icon={AlertTriangle} />
        <KpiCard label="Bias Detected" value={kpis.bias_detected} icon={Scale3d} />
        <KpiCard label="Sources Monitored" value={kpis.sources_monitored} icon={Radio} />
        <KpiCard label="Digests Sent" value={kpis.digests_sent} icon={Send} tone="gold" />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <TrendChart data={trendData} />
        </div>
        <ReliabilityDistributionChart data={reliabilityBands} />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <BiasDistributionChart data={biasBands} />
        <TopicTrendsChart data={topicTrends} />
      </div>

      <PublisherComparisonChart data={publisherComparison} />

      <div>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-navy-900 dark:text-white">Latest Analyzed Stories</h2>
          <Link href="/news" className="text-sm font-medium text-navy-600 hover:underline dark:text-gold-300">
            View all →
          </Link>
        </div>
        <div className="space-y-4">
          {stories.map((s) => (
            <NewsCard key={s.id} story={s} />
          ))}
        </div>
      </div>
    </div>
  );
}

function buildTrendData(baseCount: number, totalAnalyzed: number) {
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  return days.map((day, i) => {
    const analyzed = Math.max(4, Math.round((totalAnalyzed / 14) * (0.7 + (i % 3) * 0.2)));
    return { day, analyzed, verified: Math.round(analyzed * 0.78) };
  });
}

function buildReliabilityBands(stories: Awaited<ReturnType<typeof listStories>>["stories"]) {
  const bands = { "0-25": 0, "26-50": 0, "51-75": 0, "76-100": 0 };
  stories.forEach((s) => {
    const v = s.transparency.reliability_score;
    if (v <= 25) bands["0-25"]++;
    else if (v <= 50) bands["26-50"]++;
    else if (v <= 75) bands["51-75"]++;
    else bands["76-100"]++;
  });
  return Object.entries(bands).map(([band, count]) => ({ band, count }));
}

function buildBiasBands(stories: Awaited<ReturnType<typeof listStories>>["stories"]) {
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
}

function buildPublisherComparison(
  stories: Awaited<ReturnType<typeof listStories>>["stories"],
  publisherNames: string[]
) {
  return publisherNames.slice(0, 6).map((name) => {
    const matching = stories.filter((s) => s.publisher.name === name);
    const reliability = matching.length
      ? Math.round(matching.reduce((a, s) => a + s.transparency.reliability_score, 0) / matching.length)
      : 0;
    const bias = matching.length
      ? Math.round(matching.reduce((a, s) => a + s.bias.overall_bias_score, 0) / matching.length)
      : 0;
    return { publisher: name, reliability, bias };
  });
}

function buildTopicTrends(stories: Awaited<ReturnType<typeof listStories>>["stories"]) {
  const counts: Record<string, number> = {};
  stories.forEach((s) => {
    counts[s.topic] = (counts[s.topic] || 0) + 1;
  });
  return Object.entries(counts).map(([topic, count]) => ({ topic, count }));
}
