import { describe, it, expect } from "vitest";
import { runNewsAnalysisAgent } from "@/services/ai/newsAnalysisAgent";

describe("NewsAnalysisAgent orchestrator", () => {
  it("marks items with insufficient content as FAILED without throwing", async () => {
    const result = await runNewsAnalysisAgent({
      newsItemId: "test-1",
      title: "",
      contentSnippet: "",
    });
    expect(result.status).toBe("FAILED");
    expect(result.errors.length).toBeGreaterThan(0);
  });

  it("successfully processes reasonable article content end-to-end (demo/heuristic mode)", async () => {
    const result = await runNewsAnalysisAgent({
      newsItemId: "test-2",
      title: "City Council Approves New Transit Budget",
      contentSnippet:
        "The city council voted 7-2 to approve a $40 million transit budget increase. Officials said the funds would expand bus routes by 15% starting next year.",
    });

    expect(result.status).toBe("PUBLISHED");
    expect(result.summary.summary.length).toBeGreaterThan(0);
    expect(result.transparency.transparency_score).toBeGreaterThanOrEqual(0);
    expect(result.bias.overallBias).toBeGreaterThanOrEqual(0);
  });

  it("never throws even with unusual input", async () => {
    await expect(
      runNewsAnalysisAgent({ newsItemId: "test-3", title: "!!!???", contentSnippet: "???!!!" })
    ).resolves.toBeTruthy();
  });
});
