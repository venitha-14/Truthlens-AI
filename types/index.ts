// Core domain types shared across the app, services, and jobs.
// These mirror the Supabase schema defined in supabase/migrations/0001_init.sql

export type ProcessingStatus =
  | "DETECTED"
  | "PROCESSING"
  | "ANALYZING"
  | "VERIFIED"
  | "PUBLISHED"
  | "FAILED";

export type ClaimVerdict =
  | "Verified"
  | "Supported"
  | "Partially Supported"
  | "Unverified"
  | "Contradicted"
  | "Insufficient Evidence";

export type SourceType = "article" | "video";

export type NotificationChannel = "email" | "whatsapp";

export type FeedbackCategory =
  | "Accuracy"
  | "Bias Detection"
  | "Summary Quality"
  | "User Experience"
  | "Notifications"
  | "Feature Request"
  | "Bug Report"
  | "Other";

export interface Publisher {
  id: string;
  name: string;
  logo: string;
  website: string;
  api_source: "NewsAPI" | "GNews" | "RSS" | "YouTube" | "Manual";
  category: string;
  credibility_metadata: {
    founded?: string;
    ownership?: string;
    notes?: string;
  };
  active: boolean;
  status?: "healthy" | "degraded" | "error";
  last_checked_at?: string;
  articles_detected?: number;
  processing_success_rate?: number;
  created_at: string;
}

export interface NewsItem {
  id: string;
  title: string;
  publisher_id: string;
  publisher?: Publisher;
  source_url: string;
  source_type: SourceType;
  published_at: string;
  detected_at: string;
  thumbnail_url: string;
  topic: string;
  language: string;
  status: ProcessingStatus;
  created_at: string;
  is_demo?: boolean;
}

export interface Summary {
  id: string;
  news_item_id: string;
  summary: string;
  short_summary: string;
  key_points: string[];
  generated_at: string;
  ai_model: string;
  confidence: number; // 0-100
}

export interface Evidence {
  id: string;
  claim_id: string;
  source_name: string;
  source_url: string;
  evidence_summary: string;
  source_type: "news" | "factcheck" | "official" | "academic" | "other";
  reliability_indicator: "high" | "medium" | "low";
  created_at: string;
}

export interface Claim {
  id: string;
  news_item_id: string;
  claim_text: string;
  verdict: ClaimVerdict;
  confidence: number; // 0-100
  explanation: string;
  evidence?: Evidence[];
  created_at: string;
}

export interface BiasAnalysis {
  id: string;
  news_item_id: string;
  overall_bias_score: number;
  framing_score: number;
  emotional_language_score: number;
  sensationalism_score: number;
  loaded_language_score: number;
  analysis: string;
  created_at: string;
}

export interface TransparencyScore {
  id: string;
  news_item_id: string;
  reliability_score: number;
  evidence_score: number;
  source_diversity_score: number;
  transparency_score: number;
  created_at: string;
}

export interface FullStory extends NewsItem {
  publisher: Publisher;
  summary: Summary;
  claims: Claim[];
  bias: BiasAnalysis;
  transparency: TransparencyScore;
}

export interface UserPreferences {
  user_id: string;
  daily_digest_enabled: boolean;
  email_enabled: boolean;
  whatsapp_enabled: boolean;
  digest_time: string; // HH:mm
  timezone: string;
  preferred_topics: string[];
  preferred_languages: string[];
  bias_filter: "all" | "low_only" | "warn_moderate_high";
  story_count: number;
  created_at: string;
  updated_at: string;
}

export interface AppUser {
  id: string;
  name: string;
  email: string;
  avatar: string;
  role: "user" | "admin";
  created_at: string;
  updated_at: string;
}

export interface FeedbackEntry {
  id: string;
  user_id: string;
  rating: number; // 1-5
  category: FeedbackCategory;
  message: string;
  suggestion?: string;
  created_at: string;
}

export interface NotificationRecord {
  id: string;
  user_id: string;
  news_item_id?: string;
  notification_type: "digest" | "important_story" | "verification_update";
  channel: NotificationChannel;
  status: "queued" | "sent" | "failed" | "not_configured";
  sent_at?: string;
}

export interface KpiSnapshot {
  articles_analyzed: number;
  verified_stories: number;
  needs_review: number;
  bias_detected: number;
  sources_monitored: number;
  digests_sent: number;
}
