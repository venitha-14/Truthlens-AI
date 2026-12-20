import { extractClaims } from "./claimExtractor";
import { verifyClaim, type ClaimVerificationResult } from "./factChecker";
import { detectBias, type BiasResult } from "./biasDetector";
import { generateSummary, type SummaryResult } from "./summarizer";
import { calculateTransparency, type TransparencyResult } from "./transparencyAnalyzer";
import { classifyTopic } from "./topicClassifier";

export interface NewsAnalysisInput {
  newsItemId: string;
  title: string;
  /** Short snippet/description only — never the full publisher article body. */
  contentSnippet: string;
}

export interface NewsAnalysisOutput {
  newsItemId: string;
  topic: string;
  language: string;
  summary: SummaryResult;
  claims: Array<ClaimVerificationResult & { claim_text: string }>;
  bias: BiasResult;
  transparency: TransparencyResult;
  status: "PUBLISHED" | "FAILED";
  errors: string[];
}

/**
 * NewsAnalysisAgent
 *
 *   Extract Claims -> Gather Evidence -> Verify Claims -> Detect Bias
 *   -> Generate Summary -> Calculate Transparency -> Generate Explanation
 *
 * Every stage is wrapped so that a single stage failure (AI timeout, rate
 * limit, malformed output, an unreachable evidence source) degrades that
 * stage to a safe fallback rather than crashing the whole pipeline. The
 * overall job is only marked FAILED if analysis cannot proceed at all.
 */
export async function runNewsAnalysisAgent(input: NewsAnalysisInput): Promise<NewsAnalysisOutput> {
  const errors: string[] = [];
  const text = `${input.title}. ${input.contentSnippet}`.trim();

  if (!text || text.length < 10) {
    return {
      newsItemId: input.newsItemId,
      topic: "World",
      language: "en",
      summary: {
        summary: "Insufficient content was available to analyze this item.",
        short_summary: "Insufficient content available.",
        key_points: [],
        confidence: 0,
      },
      claims: [],
      bias: {
        overallBias: 0,
        emotionalLanguage: 0,
        sensationalism: 0,
        loadedLanguage: 0,
        framing: 0,
        explanation: "No content available for bias analysis.",
      },
      transparency: {
        reliability_score: 0,
        evidence_score: 0,
        source_diversity_score: 0,
        transparency_score: 0,
        explanation: "No content was available to analyze.",
      },
      status: "FAILED",
      errors: ["Insufficient source content"],
    };
  }

  // Stage 1: Topic classification (non-critical — defaults on failure)
  let topic = "World";
  let language = "en";
  try {
    const classified = await classifyTopic(text);
    topic = classified.topic;
    language = classified.language;
  } catch (err) {
    errors.push("Topic classification failed; defaulted to World/en.");
  }

  // Stage 2: Claim extraction
  let extracted: Awaited<ReturnType<typeof extractClaims>> = [];
  try {
    extracted = await extractClaims(text);
  } catch (err) {
    errors.push("Claim extraction failed.");
  }

  // Stage 3 & 4: Evidence gathering + verification (per claim, isolated failures)
  const claims: Array<ClaimVerificationResult & { claim_text: string }> = [];
  for (const claim of extracted.slice(0, 6)) {
    try {
      const verification = await verifyClaim(claim.claim_text, text);
      claims.push({ ...verification, claim_text: claim.claim_text });
    } catch (err) {
      errors.push(`Verification failed for claim: "${claim.claim_text.slice(0, 60)}..."`);
      claims.push({
        claim_text: claim.claim_text,
        verdict: "Insufficient Evidence",
        confidence: 0,
        explanation: "Verification could not be completed due to a processing error.",
        evidence: [],
      });
    }
  }

  // Stage 5: Bias detection
  let bias: BiasResult;
  try {
    bias = await detectBias(text);
  } catch (err) {
    errors.push("Bias detection failed.");
    bias = {
      overallBias: 0,
      emotionalLanguage: 0,
      sensationalism: 0,
      loadedLanguage: 0,
      framing: 0,
      explanation: "Bias analysis unavailable due to a processing error.",
    };
  }

  // Stage 6: Summary generation
  let summary: SummaryResult;
  try {
    summary = await generateSummary(text, claims);
  } catch (err) {
    errors.push("Summary generation failed.");
    summary = {
      summary: "Summary temporarily unavailable. This story will be reprocessed automatically.",
      short_summary: "Summary temporarily unavailable.",
      key_points: [],
      confidence: 0,
    };
  }

  // Stage 7: Transparency scoring (deterministic — should not throw, but guarded anyway)
  let transparency: TransparencyResult;
  try {
    transparency = calculateTransparency(claims, bias);
  } catch (err) {
    errors.push("Transparency scoring failed.");
    transparency = {
      reliability_score: 0,
      evidence_score: 0,
      source_diversity_score: 0,
      transparency_score: 0,
      explanation: "Transparency scoring unavailable due to a processing error.",
    };
  }

  return {
    newsItemId: input.newsItemId,
    topic,
    language,
    summary,
    claims,
    bias,
    transparency,
    status: "PUBLISHED",
    errors,
  };
}
