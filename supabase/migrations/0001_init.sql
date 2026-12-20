-- TruthLens AI — Initial schema
-- Run via `supabase db push` or the Supabase SQL editor.

create extension if not exists "uuid-ossp";

-- ---------------------------------------------------------------------
-- users (mirrors auth.users; created via trigger on signup)
-- ---------------------------------------------------------------------
create table if not exists public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null default '',
  email text not null,
  avatar text default '',
  role text not null default 'user' check (role in ('user', 'admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.users (id, name, email, avatar)
  values (new.id, coalesce(new.raw_user_meta_data->>'name', ''), new.email, '');
  insert into public.user_preferences (user_id) values (new.id);
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ---------------------------------------------------------------------
-- user_preferences
-- ---------------------------------------------------------------------
create table if not exists public.user_preferences (
  user_id uuid primary key references public.users(id) on delete cascade,
  daily_digest_enabled boolean not null default true,
  email_enabled boolean not null default true,
  whatsapp_enabled boolean not null default false,
  digest_time text not null default '07:30',
  timezone text not null default 'UTC',
  preferred_topics text[] not null default '{}',
  preferred_languages text[] not null default '{en}',
  bias_filter text not null default 'all' check (bias_filter in ('all', 'low_only', 'warn_moderate_high')),
  story_count int not null default 6,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- publishers
-- ---------------------------------------------------------------------
create table if not exists public.publishers (
  id text primary key default ('pub-' || substr(uuid_generate_v4()::text, 1, 8)),
  name text not null,
  logo text default '',
  website text not null,
  api_source text not null check (api_source in ('NewsAPI', 'GNews', 'RSS', 'YouTube', 'Manual')),
  category text default '',
  credibility_metadata jsonb default '{}'::jsonb,
  active boolean not null default true,
  status text default 'healthy' check (status in ('healthy', 'degraded', 'error')),
  last_checked_at timestamptz,
  articles_detected int default 0,
  processing_success_rate int default 0,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- news_items  (metadata only — never the full article/video body)
-- ---------------------------------------------------------------------
create table if not exists public.news_items (
  id text primary key default ('news-' || substr(uuid_generate_v4()::text, 1, 12)),
  title text not null,
  publisher_id text references public.publishers(id) on delete set null,
  source_url text not null,
  external_id text,
  source_type text not null check (source_type in ('article', 'video')),
  published_at timestamptz not null,
  detected_at timestamptz not null default now(),
  thumbnail_url text default '',
  topic text default 'World',
  language text default 'en',
  status text not null default 'DETECTED'
    check (status in ('DETECTED','PROCESSING','ANALYZING','VERIFIED','PUBLISHED','FAILED')),
  created_at timestamptz not null default now(),
  unique (source_url)
);
create index if not exists idx_news_items_topic on public.news_items (topic);
create index if not exists idx_news_items_publisher on public.news_items (publisher_id);
create index if not exists idx_news_items_published_at on public.news_items (published_at desc);
create index if not exists idx_news_items_title_trgm on public.news_items using gin (title gin_trgm_ops);

-- ---------------------------------------------------------------------
-- summaries
-- ---------------------------------------------------------------------
create table if not exists public.summaries (
  id text primary key default ('sum-' || substr(uuid_generate_v4()::text, 1, 8)),
  news_item_id text not null references public.news_items(id) on delete cascade,
  summary text not null,
  short_summary text not null,
  key_points text[] not null default '{}',
  generated_at timestamptz not null default now(),
  ai_model text default 'unknown',
  confidence int default 0,
  unique (news_item_id)
);

-- ---------------------------------------------------------------------
-- claims
-- ---------------------------------------------------------------------
create table if not exists public.claims (
  id text primary key default ('claim-' || substr(uuid_generate_v4()::text, 1, 8)),
  news_item_id text not null references public.news_items(id) on delete cascade,
  claim_text text not null,
  verdict text not null check (verdict in
    ('Verified','Supported','Mostly Supported','Partially Supported','Mixed Evidence','Unverified','Contradicted','Insufficient Evidence')),
  confidence int default 0,
  explanation text default '',
  created_at timestamptz not null default now()
);
create index if not exists idx_claims_news_item on public.claims (news_item_id);

-- ---------------------------------------------------------------------
-- evidence
-- ---------------------------------------------------------------------
create table if not exists public.evidence (
  id text primary key default ('ev-' || substr(uuid_generate_v4()::text, 1, 8)),
  claim_id text not null references public.claims(id) on delete cascade,
  source_name text not null,
  source_url text default '',
  evidence_summary text default '',
  source_type text default 'other' check (source_type in ('news','factcheck','official','academic','other')),
  reliability_indicator text default 'medium' check (reliability_indicator in ('high','medium','low')),
  created_at timestamptz not null default now()
);
create index if not exists idx_evidence_claim on public.evidence (claim_id);

-- ---------------------------------------------------------------------
-- bias_analysis
-- ---------------------------------------------------------------------
create table if not exists public.bias_analysis (
  id text primary key default ('bias-' || substr(uuid_generate_v4()::text, 1, 8)),
  news_item_id text not null references public.news_items(id) on delete cascade,
  overall_bias_score int default 0,
  framing_score int default 0,
  emotional_language_score int default 0,
  sensationalism_score int default 0,
  loaded_language_score int default 0,
  analysis text default '',
  created_at timestamptz not null default now(),
  unique (news_item_id)
);

-- ---------------------------------------------------------------------
-- transparency_scores
-- ---------------------------------------------------------------------
create table if not exists public.transparency_scores (
  id text primary key default ('trans-' || substr(uuid_generate_v4()::text, 1, 8)),
  news_item_id text not null references public.news_items(id) on delete cascade,
  reliability_score int default 0,
  evidence_score int default 0,
  source_diversity_score int default 0,
  transparency_score int default 0,
  created_at timestamptz not null default now(),
  unique (news_item_id)
);

-- ---------------------------------------------------------------------
-- notifications
-- ---------------------------------------------------------------------
create table if not exists public.notifications (
  id text primary key default ('notif-' || substr(uuid_generate_v4()::text, 1, 8)),
  user_id uuid not null references public.users(id) on delete cascade,
  news_item_id text references public.news_items(id) on delete set null,
  notification_type text not null check (notification_type in ('digest','important_story','verification_update')),
  channel text not null check (channel in ('email','whatsapp')),
  status text not null check (status in ('queued','sent','failed','not_configured')),
  sent_at timestamptz
);
create index if not exists idx_notifications_user on public.notifications (user_id);

-- ---------------------------------------------------------------------
-- feedback
-- ---------------------------------------------------------------------
create table if not exists public.feedback (
  id text primary key default ('fb-' || substr(uuid_generate_v4()::text, 1, 8)),
  user_id uuid not null references public.users(id) on delete cascade,
  rating int not null check (rating between 1 and 5),
  category text not null check (category in
    ('Accuracy','Bias Detection','Summary Quality','User Experience','Notifications','Feature Request','Bug Report','Other')),
  message text not null,
  suggestion text,
  created_at timestamptz not null default now()
);

-- =======================================================================
-- Row Level Security
-- =======================================================================

alter table public.users enable row level security;
alter table public.user_preferences enable row level security;
alter table public.publishers enable row level security;
alter table public.news_items enable row level security;
alter table public.summaries enable row level security;
alter table public.claims enable row level security;
alter table public.evidence enable row level security;
alter table public.bias_analysis enable row level security;
alter table public.transparency_scores enable row level security;
alter table public.notifications enable row level security;
alter table public.feedback enable row level security;

-- users: can read/update only their own row
create policy "Users can view own profile" on public.users
  for select using (auth.uid() = id);
create policy "Users can update own profile" on public.users
  for update using (auth.uid() = id);

-- user_preferences: owner only
create policy "Users can manage own preferences" on public.user_preferences
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- publishers, news_items, summaries, claims, evidence, bias_analysis,
-- transparency_scores: publicly readable (it's the core product content),
-- writes restricted to admins.
create policy "Public read publishers" on public.publishers for select using (true);
create policy "Public read news_items" on public.news_items for select using (true);
create policy "Public read summaries" on public.summaries for select using (true);
create policy "Public read claims" on public.claims for select using (true);
create policy "Public read evidence" on public.evidence for select using (true);
create policy "Public read bias_analysis" on public.bias_analysis for select using (true);
create policy "Public read transparency_scores" on public.transparency_scores for select using (true);

create policy "Admins manage publishers" on public.publishers
  for all using (exists (select 1 from public.users u where u.id = auth.uid() and u.role = 'admin'));
create policy "Service role manages news content" on public.news_items
  for all using (auth.role() = 'service_role');
create policy "Service role manages summaries" on public.summaries
  for all using (auth.role() = 'service_role');
create policy "Service role manages claims" on public.claims
  for all using (auth.role() = 'service_role');
create policy "Service role manages evidence" on public.evidence
  for all using (auth.role() = 'service_role');
create policy "Service role manages bias_analysis" on public.bias_analysis
  for all using (auth.role() = 'service_role');
create policy "Service role manages transparency_scores" on public.transparency_scores
  for all using (auth.role() = 'service_role');

-- notifications: owner only (read); writes via service role (background jobs)
create policy "Users can view own notifications" on public.notifications
  for select using (auth.uid() = user_id);
create policy "Service role manages notifications" on public.notifications
  for all using (auth.role() = 'service_role');

-- feedback: users can insert/view their own; admins can view all
create policy "Users can submit feedback" on public.feedback
  for insert with check (auth.uid() = user_id);
create policy "Users can view own feedback" on public.feedback
  for select using (auth.uid() = user_id);
create policy "Admins can view all feedback" on public.feedback
  for select using (exists (select 1 from public.users u where u.id = auth.uid() and u.role = 'admin'));

-- Enable trigram search used by idx_news_items_title_trgm
create extension if not exists pg_trgm;
