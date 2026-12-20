import { getAIProvider, safeParseJSON } from "./aiProvider";
import { biasAnalysisResponseSchema } from "@/lib/validation/schemas";
import { hasOpenAIConfig } from "@/lib/demoMode";
import { clamp } from "@/lib/utils";

export interface BiasResult {
  overallBias: number;
  emotionalLanguage: number;
  sensationalism: number;
  loadedLanguage: number;
  framing: number;
  explanation: string;
}

const SYSTEM_PROMPT = `You are a media-bias analysis engine. Analyze the given article text ONLY —
do not judge the publisher's general reputation. Score 0-100 (0 = none, 100 = extreme) for:
loaded language, emotional language, sensationalism, political/ideological framing.
Compute overallBias as a holistic weighted judgment, not a simple average.
Respond ONLY with JSON:
{ "overallBias": number, "emotionalLanguage": number, "sensationalism": number,
  "loadedLanguage": number, "framing": number, "explanation": string }`;

const LOADED_WORDS = [
  "slams", "blasts", "shocking", "outrageous", "radical", "extremist", "disaster",
  "chaos", "crisis", "explosive", "bombshell", "devastating", "furious", "blames",
  "hiding", "cover-up", "scandal", "attack", "destroy", "brutal",
];

const HEDGE_WORDS = ["allegedly", "reportedly", "according to", "sources say", "may", "could"];

/**
 * Lightweight lexical-heuristic bias scorer used when no AI key is
 * configured. Not a substitute for the real model, but gives directionally
 * reasonable, explainable scores from word-pattern signals so demo mode
 * still behaves like a working analyzer rather than static fixtures.
 */
function heuristicBias(text: string): BiasResult {
  const lower = text.toLowerCase();
  const words = lower.split(/\s+/).filter(Boolean);
  const wordCount = Math.max(words.length, 1);

  const loadedHits = LOADED_WORDS.filter((w) => lower.includes(w)).length;
  const exclamations = (text.match(/!/g) || []).length;
  const superlatives = (text.match(/\b(best|worst|never|always|everyone|no one)\b/gi) || []).length;
  const hedges = HEDGE_WORDS.filter((w) => lower.includes(w)).length;

  const loadedLanguage = clamp(Math.round((loadedHits / wordCount) * 4000));
  const emotionalLanguage = clamp(Math.round(((exclamations + superlatives) / wordCount) * 3000) + loadedLanguage * 0.3);
  const sensationalism = clamp(Math.round(emotionalLanguage * 0.5 + loadedLanguage * 0.4));
  const framing = clamp(Math.round(loadedLanguage * 0.6 + (hedges > 0 ? -10 : 10)));
  const overallBias = clamp(
    Math.round(loadedLanguage * 0.3 + emotionalLanguage * 0.3 + sensationalism * 0.2 + framing * 0.2)
  );

  return {
    overallBias,
    emotionalLanguage,
    sensationalism,
    loadedLanguage,
    framing,
    explanation: `Demo-mode lexical analysis: detected ${loadedHits} loaded-language markers, ${exclamations} exclamatory punctuation marks, and ${hedges} hedging phrases across ${wordCount} words. Configure OPENAI_API_KEY for full contextual bias analysis.`,
  };
}

export async function detectBias(articleText: string): Promise<BiasResult> {
  if (!hasOpenAIConfig()) {
    return heuristicBias(articleText);
  }

  try {
    const provider = getAIProvider();
    const raw = await provider.complete({
      system: SYSTEM_PROMPT,
      prompt: articleText.slice(0, 8000),
    });
    const parsed = safeParseJSON(raw);
    const validated = biasAnalysisResponseSchema.safeParse(parsed);
    if (!validated.success) {
      console.warn("[biasDetector] AI output failed schema validation, using heuristic fallback");
      return heuristicBias(articleText);
    }
    return validated.data;
  } catch (err) {
    console.error("[biasDetector] detection failed, falling back to heuristic", err);
    return heuristicBias(articleText);
  }
}
