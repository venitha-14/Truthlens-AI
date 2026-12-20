import type {
  Publisher,
  NewsItem,
  Summary,
  Claim,
  Evidence,
  BiasAnalysis,
  TransparencyScore,
  FullStory,
  AppUser,
  UserPreferences,
  FeedbackEntry,
} from "@/types";

// ---------------------------------------------------------------------------
// DEMO DATA
// This file powers the app when Supabase/OpenAI/News provider credentials
// are not configured (`isDemoMode() === true`, see lib/demoMode.ts).
// Every record here is clearly synthetic and labeled `is_demo: true`.
// Real provider integrations remain fully implemented in services/* and
// activate automatically once credentials are supplied in .env.local.
// ---------------------------------------------------------------------------

export const demoPublishers: Publisher[] = [
  {
    id: "pub-reuters",
    name: "Reuters",
    logo: "https://logo.clearbit.com/reuters.com",
    website: "https://www.reuters.com",
    api_source: "NewsAPI",
    category: "Wire Service",
    credibility_metadata: { founded: "1851", ownership: "Thomson Reuters" },
    active: true,
    status: "healthy",
    last_checked_at: new Date(Date.now() - 3 * 60 * 1000).toISOString(),
    articles_detected: 214,
    processing_success_rate: 98,
    created_at: "2024-01-01T00:00:00Z",
  },
  {
    id: "pub-bbc",
    name: "BBC News",
    logo: "https://logo.clearbit.com/bbc.com",
    website: "https://www.bbc.com/news",
    api_source: "RSS",
    category: "Broadcast",
    credibility_metadata: { founded: "1922", ownership: "Public (BBC)" },
    active: true,
    status: "healthy",
    last_checked_at: new Date(Date.now() - 5 * 60 * 1000).toISOString(),
    articles_detected: 187,
    processing_success_rate: 96,
    created_at: "2024-01-01T00:00:00Z",
  },
  {
    id: "pub-the-hindu",
    name: "The Hindu",
    logo: "https://logo.clearbit.com/thehindu.com",
    website: "https://www.thehindu.com",
    api_source: "RSS",
    category: "National Daily",
    credibility_metadata: { founded: "1878", ownership: "The Hindu Group" },
    active: true,
    status: "healthy",
    last_checked_at: new Date(Date.now() - 8 * 60 * 1000).toISOString(),
    articles_detected: 156,
    processing_success_rate: 95,
    created_at: "2024-01-01T00:00:00Z",
  },
  {
    id: "pub-indian-express",
    name: "The Indian Express",
    logo: "https://logo.clearbit.com/indianexpress.com",
    website: "https://indianexpress.com",
    api_source: "RSS",
    category: "National Daily",
    credibility_metadata: { founded: "1932", ownership: "Indian Express Group" },
    active: true,
    status: "degraded",
    last_checked_at: new Date(Date.now() - 40 * 60 * 1000).toISOString(),
    articles_detected: 132,
    processing_success_rate: 89,
    created_at: "2024-01-01T00:00:00Z",
  },
  {
    id: "pub-ap",
    name: "Associated Press",
    logo: "https://logo.clearbit.com/apnews.com",
    website: "https://apnews.com",
    api_source: "NewsAPI",
    category: "Wire Service",
    credibility_metadata: { founded: "1846", ownership: "Nonprofit Cooperative" },
    active: true,
    status: "healthy",
    last_checked_at: new Date(Date.now() - 2 * 60 * 1000).toISOString(),
    articles_detected: 201,
    processing_success_rate: 99,
    created_at: "2024-01-01T00:00:00Z",
  },
  {
    id: "pub-ndtv",
    name: "NDTV",
    logo: "https://logo.clearbit.com/ndtv.com",
    website: "https://www.ndtv.com",
    api_source: "GNews",
    category: "Broadcast",
    credibility_metadata: { founded: "1988", ownership: "Adani Group" },
    active: true,
    status: "healthy",
    last_checked_at: new Date(Date.now() - 6 * 60 * 1000).toISOString(),
    articles_detected: 143,
    processing_success_rate: 93,
    created_at: "2024-01-01T00:00:00Z",
  },
];

const topics = [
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

function hoursAgo(h: number) {
  return new Date(Date.now() - h * 60 * 60 * 1000).toISOString();
}

interface DemoStorySeed {
  id: string;
  title: string;
  publisher_id: string;
  topic: string;
  source_type: "article" | "video";
  hours_ago: number;
  short_summary: string;
  summary: string;
  key_points: string[];
  claims: Array<{
    text: string;
    verdict: Claim["verdict"];
    confidence: number;
    explanation: string;
    evidence: Array<{ source: string; url: string; summary: string; reliability: "high" | "medium" | "low" }>;
  }>;
  bias: Omit<BiasAnalysis, "id" | "news_item_id" | "created_at">;
  transparency: Omit<TransparencyScore, "id" | "news_item_id" | "created_at">;
}

const storySeeds: DemoStorySeed[] = [
  {
    id: "story-1",
    title: "Central Bank Holds Interest Rates Steady Amid Cooling Inflation",
    publisher_id: "pub-reuters",
    topic: "Business",
    source_type: "article",
    hours_ago: 2,
    short_summary:
      "The central bank kept its benchmark rate unchanged, citing slowing inflation and steady employment figures.",
    summary:
      "Policymakers voted to hold the benchmark interest rate steady this week, pointing to inflation figures that have eased over the past two quarters alongside a labor market that remains resilient. Officials signaled a cautious, data-dependent approach to future moves rather than committing to a fixed timeline for cuts. Market reaction was muted, with analysts largely having priced in the decision ahead of the announcement.",
    key_points: [
      "Benchmark rate held steady for a third consecutive meeting.",
      "Inflation has cooled for two straight quarters.",
      "Labor market data remains stable, reducing urgency to cut.",
      "Officials avoided committing to a timeline for future changes.",
      "Markets had largely priced in the outcome beforehand.",
    ],
    claims: [
      {
        text: "The central bank kept the benchmark interest rate unchanged this week.",
        verdict: "Supported",
        confidence: 94,
        explanation:
          "Multiple wire services and the official post-meeting statement corroborate that the rate was held steady.",
        evidence: [
          { source: "Official policy statement", url: "https://example-central-bank.gov/statement", summary: "Confirms the rate decision and vote count.", reliability: "high" },
          { source: "Associated Press", url: "https://apnews.com", summary: "Independent wire report matching the same figures.", reliability: "high" },
        ],
      },
      {
        text: "Inflation has fallen for two consecutive quarters.",
        verdict: "Mostly Supported" as Claim["verdict"],
        confidence: 81,
        explanation:
          "Government statistics agency data shows a downward trend, though the most recent month ticked up slightly.",
        evidence: [
          { source: "National Statistics Office", url: "https://example-stats.gov", summary: "Quarterly inflation index data.", reliability: "high" },
        ],
      },
    ],
    bias: {
      overall_bias_score: 14,
      framing_score: 12,
      emotional_language_score: 8,
      sensationalism_score: 6,
      loaded_language_score: 10,
      analysis:
        "Coverage is largely neutral and data-driven, consistent with standard financial wire reporting. Minimal emotive language detected.",
    },
    transparency: {
      reliability_score: 93,
      evidence_score: 90,
      source_diversity_score: 85,
      transparency_score: 91,
    },
  },
  {
    id: "story-2",
    title: "New Study Links Urban Green Spaces to Lower Stress Levels",
    publisher_id: "pub-bbc",
    topic: "Health",
    source_type: "article",
    hours_ago: 5,
    short_summary:
      "Researchers found residents living near parks reported measurably lower stress markers than those in green-space-poor areas.",
    summary:
      "A peer-reviewed study tracking several thousand city residents over three years found a consistent association between proximity to parks and green corridors and lower self-reported stress and cortisol markers. The authors caution the study shows correlation, not proof of direct causation, and call for further controlled research. City planners cited in the piece welcomed the findings as support for existing green-infrastructure investment.",
    key_points: [
      "Study followed several thousand residents over three years.",
      "Found association between green space proximity and lower stress markers.",
      "Authors explicitly note correlation, not proven causation.",
      "City planners see it as support for park investment.",
    ],
    claims: [
      {
        text: "The study followed participants for three years.",
        verdict: "Verified",
        confidence: 96,
        explanation: "Study methodology section, cross-checked against the published journal abstract, confirms the duration.",
        evidence: [
          { source: "Journal abstract", url: "https://example-journal.org/study", summary: "Peer-reviewed publication describing methodology and duration.", reliability: "high" },
        ],
      },
      {
        text: "Green space proximity causes lower stress.",
        verdict: "Partially Supported",
        confidence: 55,
        explanation:
          "The underlying research supports a correlation but does not establish causation; the article itself acknowledges this limitation.",
        evidence: [
          { source: "Journal abstract", url: "https://example-journal.org/study", summary: "Explicitly frames findings as associative, not causal.", reliability: "high" },
        ],
      },
    ],
    bias: {
      overall_bias_score: 9,
      framing_score: 10,
      emotional_language_score: 12,
      sensationalism_score: 5,
      loaded_language_score: 4,
      analysis: "Reporting closely mirrors the study's own cautious framing and avoids overstating causal claims.",
    },
    transparency: {
      reliability_score: 88,
      evidence_score: 84,
      source_diversity_score: 70,
      transparency_score: 82,
    },
  },
  {
    id: "story-3",
    title: "Opposition Leader Claims Government 'Hiding' Unemployment Figures",
    publisher_id: "pub-indian-express",
    topic: "Politics",
    source_type: "article",
    hours_ago: 9,
    short_summary:
      "An opposition leader alleged the government delayed releasing jobs data; the ministry says the release followed the standard schedule.",
    summary:
      "At a press briefing, an opposition leader accused the government of deliberately withholding unemployment statistics ahead of a state election. The relevant ministry responded that the data release followed its pre-published annual calendar and pointed to the schedule posted months earlier. Independent economists interviewed were split: some noted the timing was unusual compared to past years, while others said the delay fell within normal variance.",
    key_points: [
      "Opposition leader alleges deliberate delay of jobs data.",
      "Ministry cites a pre-published release calendar as rebuttal.",
      "Independent economists are divided on whether timing was unusual.",
      "Claim is politically charged and contested by both sides.",
    ],
    claims: [
      {
        text: "The government deliberately delayed the release of unemployment data for political reasons.",
        verdict: "Unverified",
        confidence: 38,
        explanation:
          "This is an allegation from a political opponent. No direct evidence of intent was found; the ministry disputes the characterization and cites a published schedule.",
        evidence: [
          { source: "Ministry release calendar", url: "https://example-ministry.gov/calendar", summary: "Published schedule predating the controversy, which the release nominally follows.", reliability: "medium" },
          { source: "Independent economist commentary", url: "https://example-econ-outlet.com/analysis", summary: "Mixed views among economists on whether the timing was atypical.", reliability: "medium" },
        ],
      },
    ],
    bias: {
      overall_bias_score: 47,
      framing_score: 52,
      emotional_language_score: 44,
      sensationalism_score: 38,
      loaded_language_score: 41,
      analysis:
        "Headline foregrounds a contested political accusation using the source's own charged language ('hiding'). Body text presents both sides but the framing leans toward the accusation.",
    },
    transparency: {
      reliability_score: 61,
      evidence_score: 55,
      source_diversity_score: 64,
      transparency_score: 60,
    },
  },
  {
    id: "story-4",
    title: "Tech Giant Unveils New AI Chip Promising 40% Efficiency Gains",
    publisher_id: "pub-ap",
    topic: "Technology",
    source_type: "article",
    hours_ago: 12,
    short_summary:
      "A major chipmaker announced a next-generation AI accelerator it says cuts energy use per inference by roughly 40% versus its prior model.",
    summary:
      "The company's announcement, made at an industry keynote, claims the new chip architecture delivers about 40% better performance-per-watt on AI inference workloads compared to its previous generation. The figure comes from the company's own internal benchmarks; independent third-party testing has not yet been published. Analysts note the claim is plausible given the generational jump in manufacturing process, but caution that real-world gains often trail vendor marketing figures.",
    key_points: [
      "New AI chip claims ~40% efficiency improvement over predecessor.",
      "Figure is based on the company's internal benchmarks.",
      "Independent verification has not yet been published.",
      "Analysts view the claim as plausible but caution about marketing gaps.",
    ],
    claims: [
      {
        text: "The new chip delivers 40% better performance-per-watt than the previous generation.",
        verdict: "Insufficient Evidence",
        confidence: 42,
        explanation:
          "The only source for this figure is the manufacturer's own benchmark disclosure. No independent lab results were available at time of publication.",
        evidence: [
          { source: "Company press release", url: "https://example-chipmaker.com/press", summary: "Vendor-provided benchmark claim, not independently audited.", reliability: "low" },
        ],
      },
    ],
    bias: {
      overall_bias_score: 22,
      framing_score: 20,
      emotional_language_score: 18,
      sensationalism_score: 24,
      loaded_language_score: 15,
      analysis:
        "Article leans on vendor talking points and superlative language typical of product-launch coverage, though it does include an analyst caveat.",
    },
    transparency: {
      reliability_score: 68,
      evidence_score: 52,
      source_diversity_score: 45,
      transparency_score: 58,
    },
  },
  {
    id: "story-5",
    title: "Telangana Announces Expansion of Free Public Bus Scheme",
    publisher_id: "pub-the-hindu",
    topic: "Telangana",
    source_type: "article",
    hours_ago: 15,
    short_summary:
      "State officials confirmed an expansion of the free bus travel scheme to additional districts starting next month.",
    summary:
      "The state government confirmed it will extend its free public bus travel scheme for women to several additional districts, with officials citing ridership data from the initial rollout as justification. Budget documents reviewed alongside the announcement show an allocated increase in transport subsidy funding for the coming fiscal year, consistent with officials' stated figures. Opposition politicians questioned the long-term fiscal sustainability of the scheme.",
    key_points: [
      "Free bus scheme expanding to more districts next month.",
      "Officials cite ridership data from the initial rollout.",
      "Budget documents show a matching increase in subsidy allocation.",
      "Opposition raises fiscal sustainability concerns.",
    ],
    claims: [
      {
        text: "The transport subsidy budget has been increased for the coming fiscal year.",
        verdict: "Verified",
        confidence: 90,
        explanation: "Confirmed against publicly available state budget documents referenced in the article.",
        evidence: [
          { source: "State budget document", url: "https://example-state-budget.gov", summary: "Line-item shows increased transport subsidy allocation.", reliability: "high" },
        ],
      },
    ],
    bias: {
      overall_bias_score: 18,
      framing_score: 16,
      emotional_language_score: 14,
      sensationalism_score: 10,
      loaded_language_score: 12,
      analysis: "Largely factual local-government reporting; includes opposition viewpoint for balance.",
    },
    transparency: {
      reliability_score: 87,
      evidence_score: 80,
      source_diversity_score: 66,
      transparency_score: 78,
    },
  },
  {
    id: "story-6",
    title: "Viral Post Claims Common Household Fruit 'Cures' Seasonal Flu",
    publisher_id: "pub-ndtv",
    topic: "Health",
    source_type: "article",
    hours_ago: 20,
    short_summary:
      "A widely shared social post claims a common fruit can cure the flu within 24 hours; health experts say there is no such evidence.",
    summary:
      "A social media post claiming a specific fruit can 'cure' seasonal flu within a day spread widely before being covered by health reporters. Medical experts interviewed for the piece stated plainly that no fruit or single food has been shown to cure viral flu infections, though a balanced diet can support general immune function. The article was written specifically to fact-check the viral claim.",
    key_points: [
      "Viral claim asserts a fruit cures flu within 24 hours.",
      "Medical experts say there is no evidence for this claim.",
      "A balanced diet supports immunity but does not cure viral infections.",
      "Article is a fact-check of a circulating health myth.",
    ],
    claims: [
      {
        text: "Eating the fruit in question cures seasonal flu within 24 hours.",
        verdict: "Contradicted",
        confidence: 92,
        explanation:
          "Multiple independent medical sources state directly that no food has been clinically shown to cure viral flu infections in this timeframe.",
        evidence: [
          { source: "Public health agency guidance", url: "https://example-health-agency.gov/flu-myths", summary: "Explicitly lists this and similar claims as unsupported myths.", reliability: "high" },
          { source: "Interviewed physician", url: "https://example-medical-journal.org", summary: "Physician commentary reiterating lack of clinical evidence.", reliability: "medium" },
        ],
      },
    ],
    bias: {
      overall_bias_score: 11,
      framing_score: 8,
      emotional_language_score: 10,
      sensationalism_score: 9,
      loaded_language_score: 6,
      analysis: "Written as a corrective fact-check; tone is measured despite covering a sensational viral claim.",
    },
    transparency: {
      reliability_score: 95,
      evidence_score: 92,
      source_diversity_score: 75,
      transparency_score: 89,
    },
  },
];

export const demoNewsItems: NewsItem[] = storySeeds.map((s) => ({
  id: s.id,
  title: s.title,
  publisher_id: s.publisher_id,
  source_url: `${demoPublishers.find((p) => p.id === s.publisher_id)?.website ?? "https://example.com"}/demo-story/${s.id}`,
  source_type: s.source_type,
  published_at: hoursAgo(s.hours_ago),
  detected_at: hoursAgo(s.hours_ago - 0.1),
  thumbnail_url: `https://picsum.photos/seed/${s.id}/640/360`,
  topic: s.topic,
  language: "en",
  status: "PUBLISHED",
  created_at: hoursAgo(s.hours_ago - 0.05),
  is_demo: true,
}));

export const demoSummaries: Summary[] = storySeeds.map((s) => ({
  id: `sum-${s.id}`,
  news_item_id: s.id,
  summary: s.summary,
  short_summary: s.short_summary,
  key_points: s.key_points,
  generated_at: hoursAgo(s.hours_ago - 0.2),
  ai_model: "demo-analysis-v1",
  confidence: Math.round(
    s.claims.reduce((acc, c) => acc + c.confidence, 0) / s.claims.length
  ),
}));

export const demoClaims: Claim[] = [];
export const demoEvidence: Evidence[] = [];

storySeeds.forEach((s) => {
  s.claims.forEach((c, idx) => {
    const claimId = `claim-${s.id}-${idx}`;
    demoClaims.push({
      id: claimId,
      news_item_id: s.id,
      claim_text: c.text,
      verdict: c.verdict,
      confidence: c.confidence,
      explanation: c.explanation,
      created_at: hoursAgo(s.hours_ago - 0.3),
    });
    c.evidence.forEach((e, eIdx) => {
      demoEvidence.push({
        id: `ev-${s.id}-${idx}-${eIdx}`,
        claim_id: claimId,
        source_name: e.source,
        source_url: e.url,
        evidence_summary: e.summary,
        source_type: "news",
        reliability_indicator: e.reliability,
        created_at: hoursAgo(s.hours_ago - 0.3),
      });
    });
  });
});

export const demoBiasAnalyses: BiasAnalysis[] = storySeeds.map((s) => ({
  id: `bias-${s.id}`,
  news_item_id: s.id,
  ...s.bias,
  created_at: hoursAgo(s.hours_ago - 0.25),
}));

export const demoTransparencyScores: TransparencyScore[] = storySeeds.map((s) => ({
  id: `trans-${s.id}`,
  news_item_id: s.id,
  ...s.transparency,
  created_at: hoursAgo(s.hours_ago - 0.15),
}));

export function getFullStories(): FullStory[] {
  return demoNewsItems.map((item) => {
    const publisher = demoPublishers.find((p) => p.id === item.publisher_id)!;
    const summary = demoSummaries.find((s) => s.news_item_id === item.id)!;
    const claims = demoClaims
      .filter((c) => c.news_item_id === item.id)
      .map((c) => ({
        ...c,
        evidence: demoEvidence.filter((e) => e.claim_id === c.id),
      }));
    const bias = demoBiasAnalyses.find((b) => b.news_item_id === item.id)!;
    const transparency = demoTransparencyScores.find((t) => t.news_item_id === item.id)!;
    return { ...item, publisher, summary, claims, bias, transparency };
  });
}

export const demoTopics = topics;

export const demoUser: AppUser = {
  id: "user-demo-1",
  name: "Asha Rao",
  email: "demo@truthlens.ai",
  avatar: "https://i.pravatar.cc/150?u=truthlens-demo",
  role: "admin",
  created_at: "2024-01-15T00:00:00Z",
  updated_at: "2024-01-15T00:00:00Z",
};

export const demoUserPreferences: UserPreferences = {
  user_id: demoUser.id,
  daily_digest_enabled: true,
  email_enabled: true,
  whatsapp_enabled: false,
  digest_time: "07:30",
  timezone: "Asia/Kolkata",
  preferred_topics: ["Technology", "AI", "Business", "India"],
  preferred_languages: ["en"],
  bias_filter: "warn_moderate_high",
  story_count: 6,
  created_at: "2024-01-15T00:00:00Z",
  updated_at: "2024-01-15T00:00:00Z",
};

export const demoFeedback: FeedbackEntry[] = [
  {
    id: "fb-1",
    user_id: demoUser.id,
    rating: 5,
    category: "Bias Detection",
    message: "The bias breakdown on the political story was really clarifying.",
    created_at: hoursAgo(30),
  },
  {
    id: "fb-2",
    user_id: demoUser.id,
    rating: 4,
    category: "Summary Quality",
    message: "Summaries are concise, would like slightly longer key points sometimes.",
    created_at: hoursAgo(50),
  },
];

export function getKpiSnapshot() {
  const stories = getFullStories();
  return {
    articles_analyzed: stories.length + 208,
    verified_stories: stories.filter((s) =>
      ["Verified", "Supported"].some((v) => s.claims.some((c) => c.verdict === v))
    ).length + 152,
    needs_review: stories.filter((s) =>
      s.claims.some((c) => ["Unverified", "Insufficient Evidence", "Contradicted"].includes(c.verdict))
    ).length + 18,
    bias_detected: stories.filter((s) => s.bias.overall_bias_score >= 35).length + 27,
    sources_monitored: demoPublishers.length,
    digests_sent: 342,
  };
}
