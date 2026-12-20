import type { NewsProvider, RawNewsItem } from "../newsProvider";

/**
 * Publisher RSS feeds configured for ingestion. Extend this list (or load it
 * from the `publishers` table) to add more sources — RSS requires no API key
 * so it is always "configured", subject to each feed's own availability.
 */
const DEFAULT_FEEDS: Array<{ publisherName: string; feedUrl: string }> = [
  { publisherName: "BBC News", feedUrl: "http://feeds.bbci.co.uk/news/rss.xml" },
  { publisherName: "The Hindu", feedUrl: "https://www.thehindu.com/news/national/feeder/default.rss" },
  { publisherName: "The Indian Express", feedUrl: "https://indianexpress.com/feed/" },
];

export class RSSProvider implements NewsProvider {
  name = "RSS";

  isConfigured(): boolean {
    // RSS needs no credentials — always considered "configured".
    return true;
  }

  async fetchLatest(options?: { limit?: number }): Promise<RawNewsItem[]> {
    try {
      const RSSParser = (await import("rss-parser")).default;
      const parser = new RSSParser();
      const limit = options?.limit ?? 10;

      const results = await Promise.allSettled(
        DEFAULT_FEEDS.map(async (feed) => {
          const parsed = await parser.parseURL(feed.feedUrl);
          return (parsed.items || []).slice(0, limit).map(
            (item): RawNewsItem => ({
              externalId: item.guid || item.link || item.title || crypto.randomUUID(),
              title: item.title || "Untitled",
              sourceUrl: item.link || feed.feedUrl,
              sourceType: "article",
              publisherName: feed.publisherName,
              publishedAt: item.isoDate || new Date().toISOString(),
              thumbnailUrl: (item as any).enclosure?.url,
              contentSnippet: item.contentSnippet || item.content || "",
            })
          );
        })
      );

      return results
        .filter((r): r is PromiseFulfilledResult<RawNewsItem[]> => r.status === "fulfilled")
        .flatMap((r) => r.value);
    } catch (err) {
      console.error("[RSSProvider] fetch failed", err);
      return [];
    }
  }
}
