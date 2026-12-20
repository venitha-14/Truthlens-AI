import type { NewsProvider, RawNewsItem } from "../newsProvider";
import { hasNewsApiConfig } from "@/lib/demoMode";

export class NewsAPIProvider implements NewsProvider {
  name = "NewsAPI";

  isConfigured(): boolean {
    return hasNewsApiConfig();
  }

  async fetchLatest(options?: { query?: string; limit?: number }): Promise<RawNewsItem[]> {
    if (!this.isConfigured()) return [];

    const url = new URL("https://newsapi.org/v2/top-headlines");
    url.searchParams.set("language", "en");
    url.searchParams.set("pageSize", String(options?.limit ?? 20));
    if (options?.query) url.searchParams.set("q", options.query);

    try {
      const res = await fetch(url.toString(), {
        headers: { "X-Api-Key": process.env.NEWS_API_KEY! },
        next: { revalidate: 0 },
      });
      if (!res.ok) {
        console.warn("[NewsAPIProvider] non-200 response", res.status);
        return [];
      }
      const data = await res.json();
      const articles = Array.isArray(data.articles) ? data.articles : [];
      return articles.map(
        (a: any): RawNewsItem => ({
          externalId: a.url,
          title: a.title,
          sourceUrl: a.url,
          sourceType: "article",
          publisherName: a.source?.name || "Unknown",
          publishedAt: a.publishedAt,
          thumbnailUrl: a.urlToImage,
          // Only the description/snippet is used for AI processing — never
          // the full article body, which NewsAPI does not provide anyway.
          contentSnippet: a.description || "",
        })
      );
    } catch (err) {
      console.error("[NewsAPIProvider] fetch failed", err);
      return [];
    }
  }
}
