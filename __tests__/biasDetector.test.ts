import { describe, it, expect } from "vitest";
import { detectBias } from "@/services/ai/biasDetector";

describe("biasDetector (demo/heuristic mode)", () => {
  it("scores neutral, factual text with low bias", async () => {
    const text =
      "The central bank held interest rates steady this week. Officials cited stable employment data and cooling inflation figures from the national statistics office.";
    const result = await detectBias(text);

    expect(result.overallBias).toBeLessThan(40);
    expect(result.explanation).toBeTruthy();
    expect(result.emotionalLanguage).toBeGreaterThanOrEqual(0);
  });

  it("scores emotionally loaded, sensational text higher", async () => {
    const text =
      "SHOCKING scandal blasts the government as officials are accused of a devastating cover-up! This outrageous crisis is a total disaster for everyone involved!!!";
    const result = await detectBias(text);

    expect(result.overallBias).toBeGreaterThan(0);
    expect(result.loadedLanguage).toBeGreaterThan(0);
  });

  it("always returns scores within the 0-100 range", async () => {
    const result = await detectBias("Some perfectly ordinary news sentence about a routine committee meeting.");
    for (const key of ["overallBias", "emotionalLanguage", "sensationalism", "loadedLanguage", "framing"] as const) {
      expect(result[key]).toBeGreaterThanOrEqual(0);
      expect(result[key]).toBeLessThanOrEqual(100);
    }
  });
});
