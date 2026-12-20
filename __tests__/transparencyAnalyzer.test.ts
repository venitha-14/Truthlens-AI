import { describe, it, expect } from "vitest";
import { calculateTransparency } from "@/services/ai/transparencyAnalyzer";
import type { ClaimVerificationResult } from "@/services/ai/factChecker";
import type { BiasResult } from "@/services/ai/biasDetector";

const lowBias: BiasResult = {
  overallBias: 10,
  emotionalLanguage: 5,
  sensationalism: 5,
  loadedLanguage: 5,
  framing: 5,
  explanation: "test",
};

const highBias: BiasResult = {
  overallBias: 80,
  emotionalLanguage: 70,
  sensationalism: 75,
  loadedLanguage: 70,
  framing: 70,
  explanation: "test",
};

function claim(verdict: ClaimVerificationResult["verdict"], evidenceCount: number, reliability: "high" | "medium" | "low"): ClaimVerificationResult {
  return {
    verdict,
    confidence: 80,
    explanation: "test",
    evidence: Array.from({ length: evidenceCount }).map((_, i) => ({
      source_name: `Source ${i}`,
      source_url: "https://example.com",
      evidence_summary: "test",
      source_type: "news",
      reliability_indicator: reliability,
    })),
  };
}

describe("transparencyAnalyzer", () => {
  it("returns low scores with an explanation when there are no claims", () => {
    const result = calculateTransparency([], lowBias);
    expect(result.reliability_score).toBeLessThan(50);
    expect(result.explanation).toMatch(/no checkable claims/i);
  });

  it("scores well-supported, well-evidenced claims with low bias highly", () => {
    const claims = [claim("Verified", 3, "high"), claim("Supported", 2, "high")];
    const result = calculateTransparency(claims, lowBias);
    expect(result.reliability_score).toBeGreaterThan(80);
    expect(result.transparency_score).toBeGreaterThan(70);
  });

  it("penalizes contradicted claims and high bias", () => {
    const claims = [claim("Contradicted", 1, "low")];
    const result = calculateTransparency(claims, highBias);
    expect(result.reliability_score).toBeLessThan(30);
  });

  it("keeps every score within 0-100", () => {
    const claims = [claim("Mixed Evidence" as any, 5, "high")];
    const result = calculateTransparency(claims, highBias);
    for (const key of ["reliability_score", "evidence_score", "source_diversity_score", "transparency_score"] as const) {
      expect(result[key]).toBeGreaterThanOrEqual(0);
      expect(result[key]).toBeLessThanOrEqual(100);
    }
  });
});
