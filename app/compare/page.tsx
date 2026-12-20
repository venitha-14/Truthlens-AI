import { listStories } from "@/lib/database/store";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScoreBar } from "@/components/ui/score-bar";
import { biasTone, reliabilityTone } from "@/lib/utils";
import Link from "next/link";
import { ExternalLink } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function ComparePage({ searchParams }: { searchParams: { topic?: string } }) {
  const { stories } = await listStories({ pageSize: 50 });

  const topics = Array.from(new Set(stories.map((s) => s.topic)));
  const activeTopic = searchParams.topic || topics[0];
  const matching = stories.filter((s) => s.topic === activeTopic);

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-4 lg:p-6">
      <div>
        <h1 className="text-2xl font-bold text-navy-900 dark:text-white">Compare Coverage</h1>
        <p className="text-sm text-navy-500 dark:text-navy-400">
          See how different publishers frame the same topic — summaries and analysis only, never full articles.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {topics.map((t) => (
          <Link
            key={t}
            href={`/compare?topic=${encodeURIComponent(t)}`}
            className={
              "rounded-full border px-3 py-1.5 text-xs font-medium " +
              (t === activeTopic
                ? "border-navy-800 bg-navy-800 text-white dark:border-gold-400 dark:bg-gold-400 dark:text-navy-900"
                : "border-navy-200 text-navy-600 hover:bg-navy-50 dark:border-navy-700 dark:text-navy-300 dark:hover:bg-navy-800")
            }
          >
            {t}
          </Link>
        ))}
      </div>

      {matching.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-navy-200 p-12 text-center dark:border-navy-700">
          <p className="font-medium text-navy-700 dark:text-navy-200">No stories to compare for this topic yet</p>
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-3">
          {matching.map((s) => (
            <Card key={s.id}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base">{s.publisher.name}</CardTitle>
                  <Badge variant="outline">{s.claims[0]?.verdict ?? "Unverified"}</Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <Link href={`/news/${s.id}`} className="line-clamp-2 block text-sm font-semibold text-navy-900 hover:underline dark:text-white">
                  {s.title}
                </Link>
                <p className="line-clamp-3 text-sm text-navy-600 dark:text-navy-300">{s.summary.short_summary}</p>

                <ScoreBar label="Bias" value={s.bias.overall_bias_score} tone={biasTone(s.bias.overall_bias_score)} />
                <ScoreBar label="Reliability" value={s.transparency.reliability_score} tone={reliabilityTone(s.transparency.reliability_score)} />

                <div className="flex items-center justify-between pt-1 text-xs">
                  <Link href={`/news/${s.id}`} className="font-medium text-navy-600 hover:underline dark:text-gold-300">
                    Full analysis
                  </Link>
                  <a href={s.source_url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-navy-400 hover:underline">
                    Source <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
