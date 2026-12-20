import { z } from "zod";

// ---------------------------------------------------------------------------
// AI structured-output schemas
// Every AI service response is parsed through one of these before it is
// trusted or persisted — see services/ai/* for usage.
// ---------------------------------------------------------------------------

export const claimVerdictEnum = z.enum([
  "Verified",
  "Supported",
  "Mostly Supported",
  "Partially Supported",
  "Mixed Evidence",
  "Unverified",
  "Contradicted",
  "Insufficient Evidence",
]);

export const extractedClaimSchema = z.object({
  claim_text: z.string().min(3),
  importance: z.enum(["high", "medium", "low"]).default("medium"),
});

export const claimExtractionResponseSchema = z.object({
  claims: z.array(extractedClaimSchema).max(12),
});

export const evidenceItemSchema = z.object({
  source_name: z.string(),
  source_url: z.string().url().optional().or(z.literal("")),
  evidence_summary: z.string(),
  source_type: z.enum(["news", "factcheck", "official", "academic", "other"]).default("other"),
  reliability_indicator: z.enum(["high", "medium", "low"]).default("medium"),
});

export const claimVerificationResponseSchema = z.object({
  verdict: claimVerdictEnum,
  confidence: z.number().min(0).max(100),
  explanation: z.string().min(10),
  evidence: z.array(evidenceItemSchema).default([]),
});

export const biasAnalysisResponseSchema = z.object({
  overallBias: z.number().min(0).max(100),
  emotionalLanguage: z.number().min(0).max(100),
  sensationalism: z.number().min(0).max(100),
  loadedLanguage: z.number().min(0).max(100),
  framing: z.number().min(0).max(100),
  explanation: z.string().min(10),
});

export const summaryResponseSchema = z.object({
  summary: z.string().min(20),
  short_summary: z.string().min(10),
  key_points: z.array(z.string()).min(1).max(8),
  confidence: z.number().min(0).max(100),
});

export const topicClassificationResponseSchema = z.object({
  topic: z.string(),
  language: z.string().default("en"),
});

// ---------------------------------------------------------------------------
// API input schemas
// ---------------------------------------------------------------------------

export const feedbackInputSchema = z.object({
  rating: z.number().int().min(1).max(5),
  category: z.enum([
    "Accuracy",
    "Bias Detection",
    "Summary Quality",
    "User Experience",
    "Notifications",
    "Feature Request",
    "Bug Report",
    "Other",
  ]),
  message: z.string().min(5).max(4000),
  suggestion: z.string().max(2000).optional(),
});

export const publisherInputSchema = z.object({
  name: z.string().min(2),
  website: z.string().url(),
  api_source: z.enum(["NewsAPI", "GNews", "RSS", "YouTube", "Manual"]),
  category: z.string().min(2),
  feedUrl: z.string().url().optional(),
  active: z.boolean().default(true),
});

export const preferencesInputSchema = z.object({
  daily_digest_enabled: z.boolean(),
  email_enabled: z.boolean(),
  whatsapp_enabled: z.boolean(),
  digest_time: z.string().regex(/^\d{2}:\d{2}$/),
  timezone: z.string(),
  preferred_topics: z.array(z.string()),
  preferred_languages: z.array(z.string()),
  bias_filter: z.enum(["all", "low_only", "warn_moderate_high"]),
  story_count: z.number().int().min(3).max(20),
});

export const digestSendInputSchema = z.object({
  userId: z.string().optional(),
  preview: z.boolean().default(false),
});

export type FeedbackInput = z.infer<typeof feedbackInputSchema>;
export type PublisherInput = z.infer<typeof publisherInputSchema>;
export type PreferencesInput = z.infer<typeof preferencesInputSchema>;
