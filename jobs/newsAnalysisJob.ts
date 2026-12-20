import { runNewsAnalysisAgent } from "@/services/ai/newsAnalysisAgent";
import { addDemoStory } from "@/lib/database/store";
import { demoPublishers } from "@/data/demoData";
import type { FullStory, ProcessingStatus, SourceType } from "@/types";

export interface QueuedAnalysisItem {
  externalId: string;
  title: string;
  sourceUrl: string;
  sourceType: SourceType;
  publisherId: string;
  publishedAt: string;
  thumbnailUrl?: string;
  contentSnippet: string;
}

/**
 * Simple database-backed development queue.
 *
 * A production deployment should swap this in-memory array for a real
 * `processing_queue` table (status: DETECTED -> PROCESSING -> ANALYZING ->
 * VERIFIED -> PUBLISHED/FAILED) or a managed queue such as Redis/BullMQ —
 * the enqueue/consume interface below is intentionally narrow so that swap
 * doesn't touch any calling code.
 */
const queue: QueuedAnalysisItem[] = [];
export const processingStatusLog: Record<string, ProcessingStatus> = {};

export async function enqueueAnalysis(item: QueuedAnalysisItem) {
  queue.push(item);
  processingStatusLog[item.externalId] = "DETECTED";
}

export async function drainQueue() {
  const results: FullStory[] = [];
  while (queue.length > 0) {
    const item = queue.shift()!;
    try {
      const story = await processQueuedItem(item);
      results.push(story);
    } catch (err) {
      console.error("[newsAnalysisJob] processing failed for", item.externalId, err);
      processingStatusLog[item.externalId] = "FAILED";
    }
  }
  return results;
}

async function processQueuedItem(item: QueuedAnalysisItem): Promise<FullStory> {
  processingStatusLog[item.externalId] = "PROCESSING";

  const newsItemId = `news-${item.externalId.replace(/[^a-zA-Z0-9]/g, "").slice(-12) || crypto.randomUUID().slice(0, 8)}`;

  processingStatusLog[item.externalId] = "ANALYZING";
  const analysis = await runNewsAnalysisAgent({
    newsItemId,
    title: item.title,
    contentSnippet: item.contentSnippet,
  });

  processingStatusLog[item.externalId] = analysis.status === "PUBLISHED" ? "VERIFIED" : "FAILED";

  const publisher =
    demoPublishers.find((p) => p.id === item.publisherId) ?? demoPublishers[0];

  const story: FullStory = {
    id: newsItemId,
    title: item.title,
    publisher_id: publisher.id,
    publisher,
    source_url: item.sourceUrl,
    source_type: item.sourceType,
    published_at: item.publishedAt,
    detected_at: new Date().toISOString(),
    thumbnail_url: item.thumbnailUrl || `https://picsum.photos/seed/${newsItemId}/640/360`,
    topic: analysis.topic,
    language: analysis.language,
    status: analysis.status,
    created_at: new Date().toISOString(),
    summary: {
      id: `sum-${newsItemId}`,
      news_item_id: newsItemId,
      summary: analysis.summary.summary,
      short_summary: analysis.summary.short_summary,
      key_points: analysis.summary.key_points,
      generated_at: new Date().toISOString(),
      ai_model: "truthlens-agent-v1",
      confidence: analysis.summary.confidence,
    },
    claims: analysis.claims.map((c, idx) => ({
      id: `claim-${newsItemId}-${idx}`,
      news_item_id: newsItemId,
      claim_text: c.claim_text,
      verdict: c.verdict,
      confidence: c.confidence,
      explanation: c.explanation,
      created_at: new Date().toISOString(),
      evidence: c.evidence.map((e, eIdx) => ({
        id: `ev-${newsItemId}-${idx}-${eIdx}`,
        claim_id: `claim-${newsItemId}-${idx}`,
        source_name: e.source_name,
        source_url: e.source_url,
        evidence_summary: e.evidence_summary,
        source_type: e.source_type,
        reliability_indicator: e.reliability_indicator,
        created_at: new Date().toISOString(),
      })),
    })),
    bias: {
      id: `bias-${newsItemId}`,
      news_item_id: newsItemId,
      overall_bias_score: analysis.bias.overallBias,
      framing_score: analysis.bias.framing,
      emotional_language_score: analysis.bias.emotionalLanguage,
      sensationalism_score: analysis.bias.sensationalism,
      loaded_language_score: analysis.bias.loadedLanguage,
      analysis: analysis.bias.explanation,
      created_at: new Date().toISOString(),
    },
    transparency: {
      id: `trans-${newsItemId}`,
      news_item_id: newsItemId,
      reliability_score: analysis.transparency.reliability_score,
      evidence_score: analysis.transparency.evidence_score,
      source_diversity_score: analysis.transparency.source_diversity_score,
      transparency_score: analysis.transparency.transparency_score,
      created_at: new Date().toISOString(),
    },
  };

  addDemoStory(story);
  return story;
}
