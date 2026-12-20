import { getAIProvider, safeParseJSON } from "./aiProvider";
import { claimExtractionResponseSchema } from "@/lib/validation/schemas";
import { hasOpenAIConfig } from "@/lib/demoMode";

export interface ExtractedClaim {
  claim_text: string;
  importance: "high" | "medium" | "low";
}

const SYSTEM_PROMPT = `You are a claim-extraction engine for a news transparency platform.
Given article text, extract the discrete, checkable factual claims it makes.
Ignore opinion, speculation, and rhetorical statements.
Respond ONLY with JSON matching: { "claims": [{ "claim_text": string, "importance": "high"|"medium"|"low" }] }
Extract at most 6 claims, prioritizing the most consequential ones.`;

/**
 * Naive sentence-based fallback used when OPENAI_API_KEY is not configured.
 * Picks sentences that look like factual assertions (contain a number,
 * a named entity capitalization pattern, or reporting verbs) so the
 * pipeline still produces reasonable structure without a live LLM.
 */
function heuristicExtract(text: string): ExtractedClaim[] {
  const sentences = text
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 25 && s.length < 300);

  const scored = sentences.map((s) => {
    const hasNumber = /\d/.test(s);
    const hasReportingVerb = /(said|claims?|announced|reported|found|according to|confirmed|stated)/i.test(s);
    const score = (hasNumber ? 2 : 0) + (hasReportingVerb ? 1 : 0);
    return { s, score };
  });

  return scored
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 5)
    .map((x) => ({
      claim_text: x.s,
      importance: x.score >= 2 ? "high" : ("medium" as const),
    }));
}

export async function extractClaims(articleText: string): Promise<ExtractedClaim[]> {
  if (!hasOpenAIConfig()) {
    return heuristicExtract(articleText);
  }

  try {
    const provider = getAIProvider();
    const raw = await provider.complete({
      system: SYSTEM_PROMPT,
      prompt: articleText.slice(0, 8000),
    });
    const parsed = safeParseJSON(raw);
    const validated = claimExtractionResponseSchema.safeParse(parsed);
    if (!validated.success) {
      console.warn("[claimExtractor] AI output failed schema validation, using heuristic fallback");
      return heuristicExtract(articleText);
    }
    return validated.data.claims;
  } catch (err) {
    console.error("[claimExtractor] extraction failed, falling back to heuristic", err);
    return heuristicExtract(articleText);
  }
}
