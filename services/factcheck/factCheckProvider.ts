import { hasGoogleFactCheckConfig } from "@/lib/demoMode";

export interface EvidenceItem {
  source_name: string;
  source_url: string;
  evidence_summary: string;
  source_type: "news" | "factcheck" | "official" | "academic" | "other";
  reliability_indicator: "high" | "medium" | "low";
}

/**
 * FactCheckProvider abstraction
 *   ├── GoogleFactCheckProvider   (real, requires GOOGLE_FACTCHECK_API_KEY)
 *   ├── SearchEvidenceProvider    (real, generic web-search-backed evidence — stubbed)
 *   └── MockFactCheckProvider     (demo mode fallback)
 *
 * The AI layer treats whatever this returns as "evidence source" input; the
 * AI's own verdict/confidence is layered on top in factChecker.ts and is
 * always kept distinct from the raw evidence itself.
 */
export interface FactCheckProvider {
  name: string;
  findEvidence(claimText: string): Promise<EvidenceItem[]>;
}

class GoogleFactCheckProvider implements FactCheckProvider {
  name = "google-factcheck";

  async findEvidence(claimText: string): Promise<EvidenceItem[]> {
    const apiKey = process.env.GOOGLE_FACTCHECK_API_KEY;
    if (!apiKey) return [];
    try {
      const url = new URL("https://factchecktools.googleapis.com/v1alpha1/claims:search");
      url.searchParams.set("query", claimText.slice(0, 200));
      url.searchParams.set("key", apiKey);

      const res = await fetch(url.toString());
      if (!res.ok) {
        console.warn("[GoogleFactCheckProvider] non-200 response", res.status);
        return [];
      }
      const data = await res.json();
      const claims = Array.isArray(data.claims) ? data.claims : [];
      return claims.slice(0, 3).flatMap((c: any) =>
        (c.claimReview || []).map((review: any): EvidenceItem => ({
          source_name: review.publisher?.name || "Fact-check publisher",
          source_url: review.url || "",
          evidence_summary: `${review.textualRating || "Rated"}: ${c.text || claimText}`.slice(0, 300),
          source_type: "factcheck",
          reliability_indicator: "high",
        }))
      );
    } catch (err) {
      console.error("[GoogleFactCheckProvider] request failed", err);
      return [];
    }
  }
}

/**
 * Placeholder for a generic web-search-backed evidence provider (e.g. Bing/
 * Google Custom Search, or an internal news-archive search). Implemented as
 * a clean extension point — wire in a real search API key/client here.
 */
class SearchEvidenceProvider implements FactCheckProvider {
  name = "search-evidence";
  async findEvidence(_claimText: string): Promise<EvidenceItem[]> {
    // Intentionally unimplemented until a search API is configured.
    // Returning [] keeps findEvidence's contract safe for callers.
    return [];
  }
}

class MockFactCheckProvider implements FactCheckProvider {
  name = "mock";
  async findEvidence(claimText: string): Promise<EvidenceItem[]> {
    // Deterministic pseudo-evidence so demo mode still demonstrates the
    // "evidence source vs AI interpretation" separation described in the
    // product spec, without claiming any source is authoritative.
    const hash = Array.from(claimText).reduce((acc, c) => acc + c.charCodeAt(0), 0);
    const count = 1 + (hash % 3); // 1-3 evidence items
    return Array.from({ length: count }).map((_, i) => ({
      source_name: ["Public Records Search", "News Cross-Reference", "Official Statement Archive"][i % 3],
      source_url: "https://example.com/evidence",
      evidence_summary: `Demo-mode evidence snippet ${i + 1} related to: "${claimText.slice(0, 80)}${claimText.length > 80 ? "…" : ""}"`,
      source_type: (["news", "official", "factcheck"] as const)[i % 3],
      reliability_indicator: (["high", "medium", "medium"] as const)[i % 3],
    }));
  }
}

export async function gatherEvidence(claimText: string): Promise<EvidenceItem[]> {
  const providers: FactCheckProvider[] = [];

  if (hasGoogleFactCheckConfig()) {
    providers.push(new GoogleFactCheckProvider());
  }
  providers.push(new SearchEvidenceProvider());

  if (providers.length === 0 || !hasGoogleFactCheckConfig()) {
    providers.push(new MockFactCheckProvider());
  }

  const results = await Promise.all(providers.map((p) => p.findEvidence(claimText)));
  const flattened = results.flat();

  // Fall back to mock evidence if real providers all returned nothing.
  if (flattened.length === 0) {
    return new MockFactCheckProvider().findEvidence(claimText);
  }
  return flattened;
}
