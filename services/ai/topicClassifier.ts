import { getAIProvider, safeParseJSON } from "./aiProvider";
import { topicClassificationResponseSchema } from "@/lib/validation/schemas";
import { hasOpenAIConfig } from "@/lib/demoMode";

const TOPICS = [
  "Technology",
  "AI",
  "Business",
  "Politics",
  "Science",
  "Health",
  "Sports",
  "World",
  "India",
  "Telangana",
  "Entertainment",
];

const KEYWORD_MAP: Record<string, string[]> = {
  Technology: ["software", "app", "device", "startup", "chip", "internet"],
  AI: ["artificial intelligence", "machine learning", "ai model", "chatbot", "llm"],
  Business: ["market", "stocks", "revenue", "earnings", "economy", "inflation", "rate"],
  Politics: ["election", "minister", "parliament", "government", "policy", "senator"],
  Science: ["research", "study", "scientists", "discovery", "space", "physics"],
  Health: ["health", "flu", "hospital", "disease", "vaccine", "doctor"],
  Sports: ["match", "tournament", "league", "championship", "player", "score"],
  World: ["international", "united nations", "global", "foreign"],
  India: ["india", "delhi", "mumbai", "modi", "rupee"],
  Telangana: ["telangana", "hyderabad", "warangal"],
  Entertainment: ["film", "movie", "actor", "album", "box office", "celebrity"],
};

function heuristicClassify(text: string): { topic: string; language: string } {
  const lower = text.toLowerCase();
  let best = "World";
  let bestScore = 0;
  for (const [topic, keywords] of Object.entries(KEYWORD_MAP)) {
    const score = keywords.filter((k) => lower.includes(k)).length;
    if (score > bestScore) {
      bestScore = score;
      best = topic;
    }
  }
  return { topic: best, language: "en" };
}

export async function classifyTopic(text: string): Promise<{ topic: string; language: string }> {
  if (!hasOpenAIConfig()) {
    return heuristicClassify(text);
  }
  try {
    const provider = getAIProvider();
    const raw = await provider.complete({
      system: `Classify the article into exactly one of: ${TOPICS.join(", ")}. Also detect the ISO 639-1 language code. Respond ONLY with JSON: { "topic": string, "language": string }`,
      prompt: text.slice(0, 3000),
    });
    const parsed = safeParseJSON(raw);
    const validated = topicClassificationResponseSchema.safeParse(parsed);
    if (!validated.success) return heuristicClassify(text);
    return validated.data;
  } catch (err) {
    console.error("[topicClassifier] classification failed, falling back to heuristic", err);
    return heuristicClassify(text);
  }
}
