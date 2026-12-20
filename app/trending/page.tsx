import { listStories } from "@/lib/database/store";
import { NewsCard } from "@/components/news/NewsCard";
import { TopicTrendsChart } from "@/components/charts/DashboardCharts";

export const dynamic = "force-dynamic";

export default async function TrendingPage() {
  const { stories } = await listStories({ pageSize: 50 });

  const trending = [...stories]
    .sort((a, b) => b.transparency.evidence_score - a.transparency.evidence_score)
    .slice(0, 8);

  const counts: Record<string, number> = {};
  stories.forEach((s) => (counts[s.topic] = (counts[s.topic] || 0) + 1));
  const topicData = Object.entries(counts)
    .map(([topic, count]) => ({ topic, count }))
    .sort((a, b) => b.count - a.count);

  return (
    <div className="mx-auto max-w-5xl space-y-6 p-4 lg:p-6">
      <div>
        <h1 className="text-2xl font-bold text-navy-900 dark:text-white">Trending</h1>
        <p className="text-sm text-navy-500 dark:text-navy-400">
          Highest-attention stories and topics across monitored publishers right now.
        </p>
      </div>

      <TopicTrendsChart data={topicData} />

      <div className="space-y-4">
        {trending.map((s) => (
          <NewsCard key={s.id} story={s} />
        ))}
      </div>
    </div>
  );
}
