import type { NewsProvider, RawNewsItem } from "../newsProvider";
import { hasGNewsConfig } from "@/lib/demoMode";

export class GNewsProvider implements NewsProvider {
  name = "GNews";

  isConfigured(): boolean {
    return hasGNewsConfig();
  }

  async fetchLatest(options?: { query?: string; limit?: number }): Promise<RawNewsItem[]> {
    if (!this.isConfigured()) return [];

    const url = new URL("https://gnews.io/api/v4/top-headlines");
    url.searchParams.set("lang", "en");
    url.searchParams.set("max", String(options?.limit ?? 20));
    url.searchParams.set("apikey", process.env.GNEWS_API_KEY!);
    if (options?.query) url.searchParams.set("q", options.query);

    try {
      const res = await fetch(url.toString(), { next: { revalidate: 0 } });
      if (!res.ok) {
        console.warn("[GNewsProvider] non-200 response", res.status);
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
          thumbnailUrl: a.image,
          contentSnippet: a.description || "",
        })
      );
    } catch (err) {
      console.error("[GNewsProvider] fetch failed", err);
      return [];
    }
  }
}
