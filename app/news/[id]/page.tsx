import { notFound } from "next/navigation";
import Link from "next/link";
import { ExternalLink, Info } from "lucide-react";
import { getStoryById } from "@/lib/database/store";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScoreBar } from "@/components/ui/score-bar";
import { ClaimCard } from "@/components/news/ClaimCard";
import { formatRelativeTime, biasTone, reliabilityTone } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function NewsDetailPage({ params }: { params: { id: string } }) {
  const story = await getStoryById(params.id);
  if (!story) notFound();

  return (
    <div className="mx-auto max-w-4xl space-y-6 p-4 lg:p-6">
      {/* Header */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-2 text-sm text-navy-500 dark:text-navy-400">
          <span className="font-semibold text-navy-700 dark:text-navy-200">{story.publisher.name}</span>
          <span>·</span>
          <span>{formatRelativeTime(story.published_at)}</span>
          <span>·</span>
          <Badge variant="outline">{story.topic}</Badge>
          {story.is_demo && <Badge variant="gold">Demo Analysis</Badge>}
        </div>
        <h1 className="text-2xl font-bold leading-snug text-navy-900 dark:text-white lg:text-3xl">
          {story.title}
        </h1>
        <a
          href={story.source_url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-sm font-medium text-navy-600 hover:underline dark:text-gold-300"
        >
          Read Original Source <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </div>

      {/* AI Summary */}
      <Card>
        <CardHeader>
          <CardTitle>AI Summary</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-navy-700 dark:text-navy-200">{story.summary.summary}</p>
          <div>
            <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-navy-400">Key Points</div>
            <ul className="list-inside list-disc space-y-1 text-sm text-navy-600 dark:text-navy-300">
              {story.summary.key_points.map((kp, i) => (
                <li key={i}>{kp}</li>
              ))}
            </ul>
          </div>
          <p className="text-xs text-navy-400">
            Summary confidence: {story.summary.confidence}% · Model: {story.summary.ai_model}
          </p>
        </CardContent>
      </Card>

      {/* Verification */}
      <Card>
        <CardHeader>
          <CardTitle>Claim Verification</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {story.claims.length === 0 ? (
            <p className="text-sm text-navy-500 dark:text-navy-400">No individually checkable claims were extracted from this story.</p>
          ) : (
            story.claims.map((c) => <ClaimCard key={c.id} claim={c} />)
          )}
        </CardContent>
      </Card>

      {/* Bias analysis */}
      <Card>
        <CardHeader>
          <CardTitle>Bias Analysis</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <ScoreBar label="Overall Bias" value={story.bias.overall_bias_score} tone={biasTone(story.bias.overall_bias_score)} />
            <ScoreBar label="Emotional Language" value={story.bias.emotional_language_score} tone={biasTone(story.bias.emotional_language_score)} />
            <ScoreBar label="Sensationalism" value={story.bias.sensationalism_score} tone={biasTone(story.bias.sensationalism_score)} />
            <ScoreBar label="Loaded Language" value={story.bias.loaded_language_score} tone={biasTone(story.bias.loaded_language_score)} />
            <ScoreBar label="Framing" value={story.bias.framing_score} tone={biasTone(story.bias.framing_score)} />
          </div>
          <p className="text-sm text-navy-600 dark:text-navy-300">{story.bias.analysis}</p>
        </CardContent>
      </Card>

      {/* Transparency */}
      <Card>
        <CardHeader>
          <CardTitle>Transparency Score</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <ScoreBar label="Transparency" value={story.transparency.transparency_score} tone={reliabilityTone(story.transparency.transparency_score)} />
            <ScoreBar label="Reliability" value={story.transparency.reliability_score} tone={reliabilityTone(story.transparency.reliability_score)} />
            <ScoreBar label="Evidence Strength" value={story.transparency.evidence_score} tone={reliabilityTone(story.transparency.evidence_score)} />
            <ScoreBar label="Source Diversity" value={story.transparency.source_diversity_score} tone={reliabilityTone(story.transparency.source_diversity_score)} />
          </div>
          <div className="flex gap-2 rounded-lg bg-navy-50 p-3 text-sm text-navy-600 dark:bg-navy-800 dark:text-navy-300">
            <Info className="h-4 w-4 shrink-0 translate-y-0.5" />
            <p>
              Why this score? Reliability is driven by the strength of claim
              verdicts above; evidence strength reflects the number and
              quality of cited sources; source diversity reflects how many
              distinct sources were consulted.
            </p>
          </div>
        </CardContent>
      </Card>

      <p className="rounded-lg border border-navy-100 bg-white p-4 text-xs leading-relaxed text-navy-400 dark:border-navy-800 dark:bg-navy-900">
        AI-generated verification is an assistive analysis and should not be
        considered an absolute determination of truth. Original reporting
        belongs to {story.publisher.name}. TruthLens AI provides summaries,
        analysis, and links to original sources —{" "}
        <Link href="/compare" className="underline">
          compare coverage across publishers
        </Link>
        .
      </p>
    </div>
  );
}
