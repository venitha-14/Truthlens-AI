-- TruthLens AI — Seed data
-- Populates realistic sample publishers and a handful of fully-analyzed
-- demo stories so the app has real database content to browse immediately
-- after `supabase db push` + running this seed, even before any news
-- provider / OpenAI credentials are configured.
--
-- All records inserted here are clearly demo/sample data — see the
-- "(Seed Demo)" suffix on story titles and is not meant to represent real
-- current events.

insert into public.publishers (id, name, logo, website, api_source, category, credibility_metadata, active, status, last_checked_at, articles_detected, processing_success_rate)
values
  ('pub-reuters', 'Reuters', 'https://logo.clearbit.com/reuters.com', 'https://www.reuters.com', 'NewsAPI', 'Wire Service', '{"founded":"1851","ownership":"Thomson Reuters"}', true, 'healthy', now(), 214, 98),
  ('pub-bbc', 'BBC News', 'https://logo.clearbit.com/bbc.com', 'https://www.bbc.com/news', 'RSS', 'Broadcast', '{"founded":"1922","ownership":"Public (BBC)"}', true, 'healthy', now(), 187, 96),
  ('pub-the-hindu', 'The Hindu', 'https://logo.clearbit.com/thehindu.com', 'https://www.thehindu.com', 'RSS', 'National Daily', '{"founded":"1878","ownership":"The Hindu Group"}', true, 'healthy', now(), 156, 95),
  ('pub-indian-express', 'The Indian Express', 'https://logo.clearbit.com/indianexpress.com', 'https://indianexpress.com', 'RSS', 'National Daily', '{"founded":"1932","ownership":"Indian Express Group"}', true, 'degraded', now(), 132, 89),
  ('pub-ap', 'Associated Press', 'https://logo.clearbit.com/apnews.com', 'https://apnews.com', 'NewsAPI', 'Wire Service', '{"founded":"1846","ownership":"Nonprofit Cooperative"}', true, 'healthy', now(), 201, 99),
  ('pub-ndtv', 'NDTV', 'https://logo.clearbit.com/ndtv.com', 'https://www.ndtv.com', 'GNews', 'Broadcast', '{"founded":"1988","ownership":"Adani Group"}', true, 'healthy', now(), 143, 93)
on conflict (id) do nothing;

-- Sample story 1 -------------------------------------------------------
insert into public.news_items (id, title, publisher_id, source_url, source_type, published_at, detected_at, thumbnail_url, topic, language, status)
values (
  'news-seed-1',
  'Central Bank Holds Interest Rates Steady Amid Cooling Inflation (Seed Demo)',
  'pub-reuters',
  'https://www.reuters.com/demo-seed-story-1',
  'article',
  now() - interval '2 hours',
  now() - interval '2 hours',
  'https://picsum.photos/seed/news-seed-1/640/360',
  'Business',
  'en',
  'PUBLISHED'
) on conflict (id) do nothing;

insert into public.summaries (news_item_id, summary, short_summary, key_points, ai_model, confidence)
values (
  'news-seed-1',
  'Policymakers voted to hold the benchmark interest rate steady this week, pointing to inflation figures that have eased over the past two quarters alongside a labor market that remains resilient. Officials signaled a cautious, data-dependent approach to future moves rather than committing to a fixed timeline for cuts.',
  'The central bank kept its benchmark rate unchanged, citing slowing inflation and steady employment figures.',
  array['Benchmark rate held steady for a third consecutive meeting.', 'Inflation has cooled for two straight quarters.', 'Labor market data remains stable, reducing urgency to cut.'],
  'seed-data-v1',
  87
) on conflict (news_item_id) do nothing;

insert into public.claims (id, news_item_id, claim_text, verdict, confidence, explanation)
values (
  'claim-seed-1-1',
  'news-seed-1',
  'The central bank kept the benchmark interest rate unchanged this week.',
  'Supported',
  94,
  'Multiple wire services and the official post-meeting statement corroborate that the rate was held steady.'
) on conflict (id) do nothing;

insert into public.evidence (claim_id, source_name, source_url, evidence_summary, source_type, reliability_indicator)
values
  ('claim-seed-1-1', 'Official policy statement', 'https://example-central-bank.gov/statement', 'Confirms the rate decision and vote count.', 'official', 'high'),
  ('claim-seed-1-1', 'Associated Press', 'https://apnews.com', 'Independent wire report matching the same figures.', 'news', 'high')
on conflict do nothing;

insert into public.bias_analysis (news_item_id, overall_bias_score, framing_score, emotional_language_score, sensationalism_score, loaded_language_score, analysis)
values ('news-seed-1', 14, 12, 8, 6, 10, 'Coverage is largely neutral and data-driven, consistent with standard financial wire reporting.')
on conflict (news_item_id) do nothing;

insert into public.transparency_scores (news_item_id, reliability_score, evidence_score, source_diversity_score, transparency_score)
values ('news-seed-1', 93, 90, 85, 91)
on conflict (news_item_id) do nothing;

-- Sample story 2 -------------------------------------------------------
insert into public.news_items (id, title, publisher_id, source_url, source_type, published_at, detected_at, thumbnail_url, topic, language, status)
values (
  'news-seed-2',
  'Viral Post Claims Common Household Fruit Cures Seasonal Flu (Seed Demo)',
  'pub-ndtv',
  'https://www.ndtv.com/demo-seed-story-2',
  'article',
  now() - interval '20 hours',
  now() - interval '20 hours',
  'https://picsum.photos/seed/news-seed-2/640/360',
  'Health',
  'en',
  'PUBLISHED'
) on conflict (id) do nothing;

insert into public.summaries (news_item_id, summary, short_summary, key_points, ai_model, confidence)
values (
  'news-seed-2',
  'A social media post claiming a specific fruit can cure seasonal flu within a day spread widely before being covered by health reporters. Medical experts interviewed for the piece stated plainly that no fruit or single food has been shown to cure viral flu infections.',
  'A widely shared social post claims a common fruit can cure the flu within 24 hours; health experts say there is no such evidence.',
  array['Viral claim asserts a fruit cures flu within 24 hours.', 'Medical experts say there is no evidence for this claim.', 'Article is a fact-check of a circulating health myth.'],
  'seed-data-v1',
  92
) on conflict (news_item_id) do nothing;

insert into public.claims (id, news_item_id, claim_text, verdict, confidence, explanation)
values (
  'claim-seed-2-1',
  'news-seed-2',
  'Eating the fruit in question cures seasonal flu within 24 hours.',
  'Contradicted',
  92,
  'Multiple independent medical sources state directly that no food has been clinically shown to cure viral flu infections in this timeframe.'
) on conflict (id) do nothing;

insert into public.evidence (claim_id, source_name, source_url, evidence_summary, source_type, reliability_indicator)
values
  ('claim-seed-2-1', 'Public health agency guidance', 'https://example-health-agency.gov/flu-myths', 'Explicitly lists this and similar claims as unsupported myths.', 'official', 'high')
on conflict do nothing;

insert into public.bias_analysis (news_item_id, overall_bias_score, framing_score, emotional_language_score, sensationalism_score, loaded_language_score, analysis)
values ('news-seed-2', 11, 8, 10, 9, 6, 'Written as a corrective fact-check; tone is measured despite covering a sensational viral claim.')
on conflict (news_item_id) do nothing;

insert into public.transparency_scores (news_item_id, reliability_score, evidence_score, source_diversity_score, transparency_score)
values ('news-seed-2', 95, 92, 75, 89)
on conflict (news_item_id) do nothing;
