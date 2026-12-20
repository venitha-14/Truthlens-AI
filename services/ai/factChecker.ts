import { getAIProvider, safeParseJSON } from "./aiProvider";
import { claimVerificationResponseSchema } from "@/lib/validation/schemas";
import { hasOpenAIConfig } from "@/lib/demoMode";
import { gatherEvidence } from "../factcheck/factCheckProvider";
import type { ClaimVerdict } from "@/types";

export interface ClaimVerificationResult {
  verdict: ClaimVerdict;
  confidence: number;
  explanation: string;
  evidence: Array<{
    source_name: string;
    source_url: string;
    evidence_summary: string;
    source_type: "news" | "factcheck" | "official" | "academic" | "other";
    reliability_indicator: "high" | "medium" | "low";
  }>;
}

const SYSTEM_PROMPT = `You are a responsible fact-verification assistant for a news transparency
platform. You are given a claim and a set of evidence snippets gathered from
external sources. You must NOT assert absolute truth. Weigh the evidence and
choose exactly one verdict from:
Verified, Supported, Mostly Supported, Partially Supported, Mixed Evidence,
Unverified, Contradicted, Insufficient Evidence.
Respond ONLY with JSON: { "verdict": string, "confidence": number (0-100),
"explanation": string, "evidence": [...] }
If evidence is thin or absent, prefer "Unverified" or "Insufficient Evidence"
rather than guessing.`;

/**
 * Deterministic fallback verification used without a configured AI key.
 * Uses simple evidence-count heuristics rather than pretending to have
 * verified anything with certainty.
 */
function heuristicVerify(
  claimText: string,
  evidence: Awaited<ReturnType<typeof gatherEvidence>>
): ClaimVerificationResult {
  const highReliability = evidence.filter((e) => e.reliability_indicator === "high").length;

  let verdict: ClaimVerdict = "Insufficient Evidence";
  let confidence = 30;

  if (evidence.length === 0) {
    verdict = "Unverified";
    confidence = 25;
  } else if (highReliability >= 2) {
    verdict = "Supported";
    confidence = 78;
  } else if (highReliability === 1) {
    verdict = "Partially Supported";
    confidence = 60;
  } else {
    verdict = "Unverified";
    confidence = 40;
  }

  return {
    verdict,
    confidence,
    explanation: `Demo-mode heuristic verification based on ${evidence.length} evidence source(s) (${highReliability} high-reliability). Configure OPENAI_API_KEY for full AI-assisted reasoning.`,
    evidence,
  };
}

export async function verifyClaim(claimText: string, articleContext: string): Promise<ClaimVerificationResult> {
  const evidence = await gatherEvidence(claimText);

  if (!hasOpenAIConfig()) {
    return heuristicVerify(claimText, evidence);
  }

  try {
    const provider = getAIProvider();
    const raw = await provider.complete({
      system: SYSTEM_PROMPT,
      prompt: JSON.stringify({
        claim: claimText,
        articleContext: articleContext.slice(0, 2000),
        evidence,
      }),
    });
    const parsed = safeParseJSON(raw);
    const validated = claimVerificationResponseSchema.safeParse(parsed);
    if (!validated.success) {
      console.warn("[factChecker] AI output failed schema validation, using heuristic fallback");
      return heuristicVerify(claimText, evidence);
    }
    return {
      verdict: validated.data.verdict as ClaimVerdict,
      confidence: validated.data.confidence,
      explanation: validated.data.explanation,
      evidence: validated.data.evidence.length ? (validated.data.evidence as any) : evidence,
    };
  } catch (err) {
    console.error("[factChecker] verification failed, falling back to heuristic", err);
    return heuristicVerify(claimText, evidence);
  }
}
