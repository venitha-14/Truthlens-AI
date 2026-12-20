import Link from "next/link";
import { ExternalLink, ShieldCheck, Scale3d } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { formatRelativeTime, biasTone, reliabilityTone, scoreLabel, cn } from "@/lib/utils";
import type { FullStory } from "@/types";

export function NewsCard({ story }: { story: FullStory }) {
  const topVerdict = story.claims[0]?.verdict ?? "Unverified";

  return (
    <Card className="flex flex-col overflow-hidden transition-shadow hover:shadow-lg sm:flex-row">
      <div className="h-44 w-full shrink-0 bg-navy-100 sm:h-auto sm:w-56">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={story.thumbnail_url} alt="" className="h-full w-full object-cover" />
      </div>
      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="flex flex-wrap items-center gap-2 text-xs text-navy-500 dark:text-navy-400">
          <span className="font-semibold text-navy-700 dark:text-navy-200">{story.publisher.name}</span>
          <span>·</span>
          <span>{formatRelativeTime(story.published_at)}</span>
          <span>·</span>
          <Badge variant="outline">{story.topic}</Badge>
          {story.is_demo && <Badge variant="gold">Demo Analysis</Badge>}
        </div>

        <Link href={`/news/${story.id}`} className="font-semibold leading-snug text-navy-900 hover:underline dark:text-white">
          {story.title}
        </Link>

        <p className="line-clamp-2 text-sm text-navy-600 dark:text-navy-300">{story.summary.short_summary}</p>

        <div className="mt-auto flex flex-wrap items-center gap-2 pt-1">
          <Badge variant={reliabilityTone(story.transparency.reliability_score) === "positive" ? "positive" : reliabilityTone(story.transparency.reliability_score) === "warning" ? "warning" : "negative"}>
            <ShieldCheck className="h-3 w-3" /> {story.transparency.reliability_score}% reliable
          </Badge>
          <Badge variant={biasTone(story.bias.overall_bias_score) === "positive" ? "positive" : biasTone(story.bias.overall_bias_score) === "warning" ? "warning" : "negative"}>
            <Scale3d className="h-3 w-3" /> {scoreLabel(story.bias.overall_bias_score)} bias
          </Badge>
          <Badge variant="outline">{topVerdict}</Badge>

          <div className="ml-auto flex gap-2">
            <Link href={`/news/${story.id}`} className={cn(buttonVariants({ size: "sm", variant: "outline" }))}>
              View Analysis
            </Link>
            <a
              href={story.source_url}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(buttonVariants({ size: "sm", variant: "ghost" }))}
            >
              Read Source <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </div>
    </Card>
  );
}
