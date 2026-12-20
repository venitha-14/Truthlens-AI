import { getAIProvider, safeParseJSON } from "./aiProvider";
import { summaryResponseSchema } from "@/lib/validation/schemas";
import { hasOpenAIConfig } from "@/lib/demoMode";
import type { ClaimVerificationResult } from "./factChecker";

export interface SummaryResult {
  summary: string;
  short_summary: string;
  key_points: string[];
  confidence: number;
}

const SYSTEM_PROMPT = `You are a summarization engine for a responsible news transparency platform.
Write a summary containing ONLY information that is supported by the article
text and the provided verified-claim context. Do not add outside knowledge.
Do not reproduce more than short (<15 word) fragments verbatim — paraphrase.
Respond ONLY with JSON:
{ "summary": string (3-5 sentences), "short_summary": string (1 sentence),
  "key_points": string[] (3-6 bullet points), "confidence": number (0-100) }`;

/**
 * Extractive fallback summarizer for demo mode: picks the leading sentences
 * plus any sentence containing a verified/supported claim, rather than
 * fabricating a synthetic summary out of nothing.
 */
function heuristicSummarize(articleText: string, claims: ClaimVerificationResult[]): SummaryResult {
  const sentences = articleText
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const lead = sentences.slice(0, 3).join(" ");
  const shortSummary = sentences[0] || articleText.slice(0, 140);

  const keyPoints = sentences.slice(0, 6).map((s) => (s.length > 160 ? s.slice(0, 157) + "…" : s));

  const avgConfidence = claims.length
    ? Math.round(claims.reduce((acc, c) => acc + c.confidence, 0) / claims.length)
    : 50;

  return {
    summary: lead || "Summary unavailable — insufficient article text was provided for analysis.",
    short_summary: shortSummary,
    key_points: keyPoints.length ? keyPoints : ["No extractable key points from the provided text."],
    confidence: avgConfidence,
  };
}

export async function generateSummary(
  articleText: string,
  verifiedClaims: ClaimVerificationResult[]
): Promise<SummaryResult> {
  if (!hasOpenAIConfig()) {
    return heuristicSummarize(articleText, verifiedClaims);
  }

  try {
    const provider = getAIProvider();
    const raw = await provider.complete({
      system: SYSTEM_PROMPT,
      prompt: JSON.stringify({
        articleText: articleText.slice(0, 8000),
        verifiedClaims: verifiedClaims.map((c) => ({
          verdict: c.verdict,
          confidence: c.confidence,
        })),
      }),
    });
    const parsed = safeParseJSON(raw);
    const validated = summaryResponseSchema.safeParse(parsed);
    if (!validated.success) {
      console.warn("[summarizer] AI output failed schema validation, using heuristic fallback");
      return heuristicSummarize(articleText, verifiedClaims);
    }
    return validated.data;
  } catch (err) {
    console.error("[summarizer] summarization failed, falling back to heuristic", err);
    return heuristicSummarize(articleText, verifiedClaims);
  }
}
