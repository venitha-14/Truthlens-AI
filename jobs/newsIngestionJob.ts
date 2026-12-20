import { getConfiguredProviders } from "@/services/news/newsProvider";
import { listPublishers } from "@/lib/database/store";
import { enqueueAnalysis } from "./newsAnalysisJob";

/**
 * NEW CONTENT DETECTED -> Check duplicate -> Create source metadata record
 * -> Queue processing job
 *
 * Intended to run on a schedule (see README "Cron/background jobs" for the
 * `vercel.json` cron config, or run `npm run ingest` locally). Falls back to
 * a no-op with a clear log line when no news providers are configured, so
 * the rest of the app (which runs on seeded demo stories) is unaffected.
 */

// Simple in-memory de-dup set for the life of the process. A production
// deployment should de-dup against the `news_items.source_url` /
// `external_id` column instead (see supabase/migrations/0001_init.sql).
const seenExternalIds = new Set<string>();

export async function runNewsIngestion() {
  const providers = getConfiguredProviders();

  if (providers.length === 0) {
    console.log("[newsIngestionJob] No news providers configured — skipping ingestion (demo data remains active).");
    return { detected: 0, queued: 0, providers: [] as string[] };
  }

  const publishers = await listPublishers();
  let detected = 0;
  let queued = 0;

  for (const provider of providers) {
    try {
      const items = await provider.fetchLatest({ limit: 10 });
      detected += items.length;

      for (const item of items) {
        if (seenExternalIds.has(item.externalId)) continue;
        seenExternalIds.add(item.externalId);

        const matchedPublisher = publishers.find(
          (p) => p.name.toLowerCase() === item.publisherName.toLowerCase()
        );

        await enqueueAnalysis({
          externalId: item.externalId,
          title: item.title,
          sourceUrl: item.sourceUrl,
          sourceType: item.sourceType,
          publisherId: matchedPublisher?.id ?? "pub-unknown",
          publishedAt: item.publishedAt,
          thumbnailUrl: item.thumbnailUrl,
          contentSnippet: item.contentSnippet ?? "",
        });
        queued += 1;
      }
    } catch (err) {
      console.error(`[newsIngestionJob] provider ${provider.name} failed`, err);
    }
  }

  console.log(`[newsIngestionJob] detected=${detected} queued=${queued} providers=${providers.map((p) => p.name).join(",")}`);
  return { detected, queued, providers: providers.map((p) => p.name) };
}

// Allow `npm run ingest` to invoke this directly with tsx.
if (require.main === module) {
  runNewsIngestion().then(() => process.exit(0));
}
