import type { NewsProvider, RawNewsItem } from "../newsProvider";
import { hasYouTubeConfig } from "@/lib/demoMode";

/** Configure the news channels to monitor by their YouTube channel ID. */
const MONITORED_CHANNELS: string[] = [
  // e.g. "UC16niRr50-MSBwiO3YDb3RA" (BBC News)
];

export class YouTubeNewsProvider implements NewsProvider {
  name = "YouTube";

  isConfigured(): boolean {
    return hasYouTubeConfig() && MONITORED_CHANNELS.length > 0;
  }

  async fetchLatest(options?: { limit?: number }): Promise<RawNewsItem[]> {
    if (!this.isConfigured()) return [];

    const apiKey = process.env.YOUTUBE_API_KEY!;
    const limit = options?.limit ?? 5;

    try {
      const results = await Promise.allSettled(
        MONITORED_CHANNELS.map(async (channelId) => {
          const url = new URL("https://www.googleapis.com/youtube/v3/search");
          url.searchParams.set("key", apiKey);
          url.searchParams.set("channelId", channelId);
          url.searchParams.set("part", "snippet");
          url.searchParams.set("order", "date");
          url.searchParams.set("maxResults", String(limit));
          url.searchParams.set("type", "video");

          const res = await fetch(url.toString());
          if (!res.ok) return [] as RawNewsItem[];
          const data = await res.json();
          const items = Array.isArray(data.items) ? data.items : [];

          return items.map(
            (item: any): RawNewsItem => ({
              externalId: item.id?.videoId,
              title: item.snippet?.title || "Untitled video",
              sourceUrl: `https://www.youtube.com/watch?v=${item.id?.videoId}`,
              sourceType: "video",
              publisherName: item.snippet?.channelTitle || "Unknown channel",
              publishedAt: item.snippet?.publishedAt,
              thumbnailUrl: item.snippet?.thumbnails?.high?.url,
              // Transcript fetching (via a captions API/library) would happen
              // here, temporarily, only for processing — never persisted.
              contentSnippet: item.snippet?.description || "",
            })
          );
        })
      );

      return results
        .filter((r): r is PromiseFulfilledResult<RawNewsItem[]> => r.status === "fulfilled")
        .flatMap((r) => r.value);
    } catch (err) {
      console.error("[YouTubeNewsProvider] fetch failed", err);
      return [];
    }
  }
}
