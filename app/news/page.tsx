import { listStories } from "@/lib/database/store";
import { demoTopics } from "@/data/demoData";
import { NewsCard } from "@/components/news/NewsCard";
import Link from "next/link";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function NewsPage({
  searchParams,
}: {
  searchParams: { topic?: string; q?: string; page?: string };
}) {
  const page = Number(searchParams.page || 1);
  const { stories, total } = await listStories({
    topic: searchParams.topic,
    search: searchParams.q,
    page,
    pageSize: 8,
  });

  const totalPages = Math.max(1, Math.ceil(total / 8));

  return (
    <div className="mx-auto max-w-5xl space-y-6 p-4 lg:p-6">
      <div>
        <h1 className="text-2xl font-bold text-navy-900 dark:text-white">News Feed</h1>
        <p className="text-sm text-navy-500 dark:text-navy-400">
          Every story below has been AI-analyzed for reliability, bias, and transparency.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        <TopicPill topic="All" active={!searchParams.topic || searchParams.topic === "All"} />
        {demoTopics.map((t) => (
          <TopicPill key={t} topic={t} active={searchParams.topic === t} />
        ))}
      </div>

      {stories.length === 0 ? (
        <EmptyState />
      ) : (
        <div className="space-y-4">
          {stories.map((s) => (
            <NewsCard key={s.id} story={s} />
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-4">
          {Array.from({ length: totalPages }).map((_, i) => (
            <Link
              key={i}
              href={`/news?${new URLSearchParams({ ...searchParams, page: String(i + 1) } as any).toString()}`}
              className={cn(
                "flex h-8 w-8 items-center justify-center rounded-lg text-sm font-medium",
                page === i + 1
                  ? "bg-navy-800 text-white dark:bg-gold-400 dark:text-navy-900"
                  : "text-navy-500 hover:bg-navy-50 dark:hover:bg-navy-800"
              )}
            >
              {i + 1}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

function TopicPill({ topic, active }: { topic: string; active: boolean }) {
  return (
    <Link
      href={topic === "All" ? "/news" : `/news?topic=${encodeURIComponent(topic)}`}
      className={cn(
        "rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
        active
          ? "border-navy-800 bg-navy-800 text-white dark:border-gold-400 dark:bg-gold-400 dark:text-navy-900"
          : "border-navy-200 text-navy-600 hover:bg-navy-50 dark:border-navy-700 dark:text-navy-300 dark:hover:bg-navy-800"
      )}
    >
      {topic}
    </Link>
  );
}

function EmptyState() {
  return (
    <div className="rounded-2xl border border-dashed border-navy-200 p-12 text-center dark:border-navy-700">
      <p className="font-medium text-navy-700 dark:text-navy-200">No news found</p>
      <p className="mt-1 text-sm text-navy-500 dark:text-navy-400">
        Try a different topic or clear your search.
      </p>
    </div>
  );
}
