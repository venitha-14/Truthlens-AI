import { hasOpenAIConfig } from "@/lib/demoMode";

export interface AICompletionOptions {
  system: string;
  prompt: string;
  temperature?: number;
  maxTokens?: number;
}

export interface AIProvider {
  name: string;
  /** Returns raw text output. Callers are responsible for JSON parsing + Zod validation. */
  complete(options: AICompletionOptions): Promise<string>;
}

/**
 * Real OpenAI-backed provider. Only instantiated when OPENAI_API_KEY is set.
 * Keeps the OpenAI SDK import lazy so the app can build/run without the
 * dependency ever touching the client bundle (this file is server-only).
 */
class OpenAIProvider implements AIProvider {
  name = "openai";
  private client: import("openai").default | null = null;

  private async getClient() {
    if (!this.client) {
      const { default: OpenAI } = await import("openai");
      this.client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    }
    return this.client;
  }

  async complete({ system, prompt, temperature = 0.2, maxTokens = 1200 }: AICompletionOptions) {
    const client = await this.getClient();
    const model = process.env.OPENAI_MODEL || "gpt-4o-mini";
    try {
      const response = await client.chat.completions.create({
        model,
        temperature,
        max_tokens: maxTokens,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: system },
          { role: "user", content: prompt },
        ],
      });
      return response.choices[0]?.message?.content ?? "{}";
    } catch (err) {
      console.error("[aiProvider] OpenAI request failed", err);
      throw new AIProviderError("OpenAI request failed", err);
    }
  }
}

/**
 * Deterministic mock provider used in demo mode / when OpenAI is
 * unavailable. Individual services (summarizer, biasDetector, etc.) already
 * ship curated demo data, so this provider mainly exists as a safety net for
 * any ad-hoc AI calls and to keep the abstraction fully wired end-to-end.
 */
class MockAIProvider implements AIProvider {
  name = "mock";
  async complete({ prompt }: AICompletionOptions) {
    return JSON.stringify({
      note: "Mock AI provider response — configure OPENAI_API_KEY for real analysis.",
      receivedPromptPreview: prompt.slice(0, 120),
    });
  }
}

export class AIProviderError extends Error {
  cause?: unknown;
  constructor(message: string, cause?: unknown) {
    super(message);
    this.name = "AIProviderError";
    this.cause = cause;
  }
}

let cachedProvider: AIProvider | null = null;

export function getAIProvider(): AIProvider {
  if (cachedProvider) return cachedProvider;
  cachedProvider = hasOpenAIConfig() ? new OpenAIProvider() : new MockAIProvider();
  return cachedProvider;
}

/** Safe JSON parse with a fallback, so a malformed AI response never throws past this layer. */
export function safeParseJSON<T = unknown>(text: string): T | null {
  try {
    return JSON.parse(text) as T;
  } catch {
    return null;
  }
}
