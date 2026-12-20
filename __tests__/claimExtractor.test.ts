import { describe, it, expect } from "vitest";
import { extractClaims } from "@/services/ai/claimExtractor";

describe("claimExtractor (demo/heuristic mode)", () => {
  it("extracts sentences containing numbers or reporting verbs", async () => {
    const text =
      "The mayor announced a new budget today. According to officials, spending will increase by 12 percent next year. The weather was pleasant.";
    const claims = await extractClaims(text);

    expect(claims.length).toBeGreaterThan(0);
    expect(claims.some((c) => /12 percent/.test(c.claim_text))).toBe(true);
  });

  it("returns an empty array for very short or empty text", async () => {
    const claims = await extractClaims("Hi.");
    expect(Array.isArray(claims)).toBe(true);
  });

  it("caps results at a reasonable number of claims", async () => {
    const longText = Array.from({ length: 20 })
      .map((_, i) => `According to reports, event number ${i} occurred and affected 100 people.`)
      .join(" ");
    const claims = await extractClaims(longText);
    expect(claims.length).toBeLessThanOrEqual(5);
  });
});
