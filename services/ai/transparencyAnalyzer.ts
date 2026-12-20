import { clamp } from "@/lib/utils";
import type { ClaimVerificationResult } from "./factChecker";
import type { BiasResult } from "./biasDetector";

export interface TransparencyResult {
  reliability_score: number;
  evidence_score: number;
  source_diversity_score: number;
  transparency_score: number;
  explanation: string;
}

const VERDICT_WEIGHT: Record<string, number> = {
  Verified: 100,
  Supported: 85,
  "Mostly Supported": 75,
  "Partially Supported": 55,
  "Mixed Evidence": 45,
  Unverified: 30,
  "Insufficient Evidence": 25,
  Contradicted: 5,
};

/**
 * Deterministic, explainable scoring layer — intentionally NOT an AI call.
 * Transparency scores are computed from the claim verdicts, evidence
 * counts/reliability, and bias analysis already produced upstream, so the
 * "why this score" explanation stays traceable to concrete inputs.
 */
export function calculateTransparency(
  claims: ClaimVerificationResult[],
  bias: BiasResult
): TransparencyResult {
  if (claims.length === 0) {
    return {
      reliability_score: 40,
      evidence_score: 20,
      source_diversity_score: 20,
      transparency_score: 30,
      explanation: "No checkable claims were extracted from this content, so reliability cannot be strongly assessed.",
    };
  }

  const reliability_score = clamp(
    Math.round(
      claims.reduce((acc, c) => acc + (VERDICT_WEIGHT[c.verdict] ?? 30), 0) / claims.length
    )
  );

  const totalEvidence = claims.reduce((acc, c) => acc + c.evidence.length, 0);
  const highReliabilityEvidence = claims.reduce(
    (acc, c) => acc + c.evidence.filter((e) => e.reliability_indicator === "high").length,
    0
  );
  const evidence_score = clamp(
    Math.round((totalEvidence === 0 ? 15 : (highReliabilityEvidence / Math.max(totalEvidence, 1)) * 60 + Math.min(totalEvidence * 5, 40)))
  );

  const uniqueSources = new Set(
    claims.flatMap((c) => c.evidence.map((e) => e.source_name.toLowerCase()))
  ).size;
  const source_diversity_score = clamp(Math.min(uniqueSources * 22, 100));

  const biasPenalty = Math.round(bias.overallBias * 0.3);
  const transparency_score = clamp(
    Math.round(
      reliability_score * 0.4 + evidence_score * 0.35 + source_diversity_score * 0.25 - biasPenalty * 0.15
    )
  );

  return {
    reliability_score,
    evidence_score,
    source_diversity_score,
    transparency_score,
    explanation: `Reliability reflects the average strength of ${claims.length} verified claim(s). Evidence strength reflects ${totalEvidence} evidence citation(s) (${highReliabilityEvidence} high-reliability). Source diversity reflects ${uniqueSources} distinct sources. A ${bias.overallBias}/100 bias score applied a modest downward adjustment.`,
  };
}
