import type { SourceType } from "@/types";

export interface RawNewsItem {
  externalId: string;
  title: string;
  sourceUrl: string;
  sourceType: SourceType;
  publisherName: string;
  publishedAt: string;
  thumbnailUrl?: string;
  /** Only populated transiently for processing — never persisted long-term. */
  contentSnippet?: string;
}

/**
 * NewsProvider abstraction
 *   ├── NewsAPIProvider
 *   ├── GNewsProvider
 *   ├── RSSProvider
 *   └── YouTubeNewsProvider
 *
 * Each provider only returns metadata + a short snippet for AI processing —
 * never the full publisher article/video, per the platform's copyright and
 * storage policy (see README "Content Policy").
 */
export interface NewsProvider {
  name: string;
  isConfigured(): boolean;
  fetchLatest(options?: { query?: string; limit?: number }): Promise<RawNewsItem[]>;
}

export { NewsAPIProvider } from "./providers/newsApiProvider";
export { GNewsProvider } from "./providers/gNewsProvider";
export { RSSProvider } from "./providers/rssProvider";
export { YouTubeNewsProvider } from "./providers/youtubeProvider";

import { NewsAPIProvider } from "./providers/newsApiProvider";
import { GNewsProvider } from "./providers/gNewsProvider";
import { RSSProvider } from "./providers/rssProvider";
import { YouTubeNewsProvider } from "./providers/youtubeProvider";

/** Returns every provider that has valid credentials configured. */
export function getConfiguredProviders(): NewsProvider[] {
  const all: NewsProvider[] = [
    new NewsAPIProvider(),
    new GNewsProvider(),
    new RSSProvider(),
    new YouTubeNewsProvider(),
  ];
  return all.filter((p) => p.isConfigured());
}

export function getAllProviders(): NewsProvider[] {
  return [new NewsAPIProvider(), new GNewsProvider(), new RSSProvider(), new YouTubeNewsProvider()];
}
