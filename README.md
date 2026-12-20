# TruthLens AI

### AI & ML-Powered News Bias & Transparency Platform

TruthLens AI aggregates news from multiple publishers and uses an AI
pipeline to summarize, fact-check, and bias-analyze newly published
stories — without storing or reproducing full publisher articles. It
ships fully functional in **Demo Mode** (zero configuration required) and
upgrades automatically to live data, live AI, and live notifications as
you add credentials.

---

## Table of Contents

- [Features](#features)
- [Architecture](#architecture)
- [Technology Stack](#technology-stack)
- [Folder Structure](#folder-structure)
- [Installation](#installation)
- [Environment Setup](#environment-setup)
- [Supabase Setup](#supabase-setup)
- [OpenAI Setup](#openai-setup)
- [News API Setup](#news-api-setup)
- [Resend (Email) Setup](#resend-email-setup)
- [WhatsApp Cloud API Setup](#whatsapp-cloud-api-setup)
- [Cron / Background Jobs](#cron--background-jobs)
- [Demo Mode](#demo-mode)
- [Testing](#testing)
- [Deployment](#deployment)
- [Content & Copyright Policy](#content--copyright-policy)

---

## Features

- **AI Analysis Pipeline** — claim extraction, evidence gathering, fact
  verification, bias detection, summarization, and transparency scoring
  for every story, orchestrated by a `NewsAnalysisAgent`.
- **Multi-provider news ingestion** — NewsAPI, GNews, publisher RSS feeds,
  and YouTube news channels, behind a common `NewsProvider` interface.
- **Responsible verification workflow** — every claim gets a verdict
  (`Verified` / `Supported` / `Partially Supported` / `Unverified` /
  `Contradicted` / `Insufficient Evidence`), a confidence score, and cited
  evidence — never a bare "true/false".
- **Bias analysis** — loaded language, emotional language, sensationalism,
  and framing scores per story, not per publisher.
- **Compare Coverage** — see how multiple publishers covered the same
  topic side by side.
- **Daily digest** — personalized email + WhatsApp briefings, fully
  configurable per user (topics, bias filter, story count, delivery time).
- **Publisher & processing admin tools** — manage sources, monitor the
  ingestion/analysis queue, retry failures, review feedback.
- **Demo Mode** — the entire app runs immediately after `npm install && npm
  run dev` with realistic seeded data, no API keys required.

## Architecture

```text
                    NEWS SOURCES
                         |
        -------------------------------------
        |          |          |             |
      NewsAPI     GNews      RSS        YouTube
        |          |          |             |
        -------------------------------------
                         |
                  News Ingestion (jobs/newsIngestionJob.ts)
                         |
                  Deduplication
                         |
                Content Processing
                         |
              -----------------------
              |          |           |
          Claim AI    Bias AI    Summary AI
      (services/ai/*, orchestrated by NewsAnalysisAgent)
              |          |           |
              -----------------------
                         |
                  Verification Layer (FactCheckProvider)
                         |
              Reliability / Bias Score
                         |
          PostgreSQL (Supabase) / Demo in-memory store
                         |
              -----------------------
              |          |           |
          Web App     Daily Digest   Analytics
                         |
                 ----------------
                 |              |
               Email         WhatsApp
```

Every stage of the `NewsAnalysisAgent` (`services/ai/newsAnalysisAgent.ts`)
is independently fault-tolerant: an AI timeout, rate limit, or malformed
response degrades that single stage to a safe fallback instead of failing
the whole story.

## Technology Stack

| Layer | Choice |
|---|---|
| Frontend | Next.js 14 (App Router), TypeScript, React, Tailwind CSS, Recharts, lucide-react |
| Backend | Next.js Route Handlers, Zod validation |
| Database & Auth | Supabase PostgreSQL + Supabase Auth (Row Level Security) |
| AI | OpenAI (`services/ai/aiProvider.ts` abstraction — swappable) |
| News sources | NewsAPI, GNews, RSS (`rss-parser`), YouTube Data API |
| Email | Resend |
| WhatsApp | Meta WhatsApp Cloud API |
| Validation | Zod schemas for all AI output and API input |
| Tests | Vitest |

## Folder Structure

```text
truthlens-ai/
├── app/                    # Next.js App Router pages + API routes
│   ├── (auth pages)         login, register, forgot-password
│   ├── dashboard, news, compare, trending, digest, publishers
│   ├── settings/            profile, delivery, topics
│   ├── feedback/
│   ├── admin/                publishers, processing, analytics, feedback
│   └── api/                  news, analyze, publishers, ingestion,
│                              digest, notifications, feedback, admin
├── components/              ui/, layout/, dashboard/, news/, charts/
├── lib/                     supabase/, database/ (store), validation/, utils/, demoMode.ts
├── services/
│   ├── ai/                  aiProvider, summarizer, claimExtractor, factChecker,
│   │                        biasDetector, transparencyAnalyzer, topicClassifier,
│   │                        newsAnalysisAgent (orchestrator)
│   ├── news/                 provider abstraction + NewsAPI/GNews/RSS/YouTube
│   ├── factcheck/             FactCheckProvider abstraction
│   └── notifications/        email/ (Resend), whatsapp/ (Meta Cloud API)
├── jobs/                    newsIngestionJob, newsAnalysisJob (dev queue),
│                             dailyDigestJob, notificationJob
├── supabase/                 migrations/0001_init.sql, seed/
├── data/                     demoData.ts — seeded Demo Mode content
├── types/                    shared domain types
└── __tests__/                Vitest unit tests
```

## Installation

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The app redirects to
`/dashboard`, running fully in **Demo Mode** with no further setup.

## Environment Setup

Copy `.env.example` to `.env.local` and fill in only the integrations you
want to enable — everything else keeps running on its mock/demo
implementation.

| Variable | Purpose |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` | Enables the real database + auth. Without these, the app uses an in-memory demo store. |
| `OPENAI_API_KEY`, `OPENAI_MODEL` | Enables real AI analysis. Without it, each AI service falls back to a deterministic heuristic (lexical bias scoring, extractive summarization, etc.) so the pipeline still runs end-to-end. |
| `NEWS_API_KEY`, `GNEWS_API_KEY`, `YOUTUBE_API_KEY` | Enables live news ingestion from each provider. RSS needs no key. |
| `GOOGLE_FACTCHECK_API_KEY` | Enables real fact-check evidence lookups. |
| `RESEND_API_KEY`, `EMAIL_FROM` | Enables real email delivery. Without it, emails are logged to the server console instead of sent. |
| `WHATSAPP_ACCESS_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID`, `WHATSAPP_BUSINESS_ACCOUNT_ID` | Enables real WhatsApp delivery. Without it, the UI shows "WhatsApp integration not configured". |
| `CRON_SECRET` | Bearer token required to call `/api/ingestion/run` and `/api/digest/send` from an external scheduler. |
| `NEXT_PUBLIC_APP_URL`, `NEXT_PUBLIC_APP_NAME` | Used in links inside emails/digests. |
| `SEED_DEMO_EMAIL`, `SEED_DEMO_PASSWORD` | Optional — used only by `npm run seed` to create a demo Supabase Auth account. Never hard-coded in source. |

## Supabase Setup

1. Create a project at [supabase.com](https://supabase.com).
2. Copy your Project URL, anon key, and service role key into `.env.local`.
3. Apply the schema:
   ```bash
   supabase link --project-ref <your-project-ref>
   supabase db push
   ```
   or paste the contents of `supabase/migrations/0001_init.sql` into the
   Supabase SQL editor.
4. (Optional) Seed sample data:
   ```bash
   npm run seed
   ```
   or run `supabase/seed/seed.sql` directly in the SQL editor.
5. Row Level Security is enabled on every table — see the policies at the
   bottom of `0001_init.sql`. Publishers/news content are publicly
   readable; user-specific data (`user_preferences`, `notifications`,
   `feedback`) is scoped to `auth.uid()`.

Once these env vars are set, `lib/database/store.ts` automatically starts
reading/writing Supabase instead of the in-memory demo store — no code
changes required elsewhere in the app.

## OpenAI Setup

1. Create an API key at [platform.openai.com](https://platform.openai.com).
2. Set `OPENAI_API_KEY` (and optionally `OPENAI_MODEL`, default
   `gpt-4o-mini`) in `.env.local`.
3. All AI calls go through `services/ai/aiProvider.ts`, are validated with
   Zod (`lib/validation/schemas.ts`), and fall back to a deterministic
   heuristic on any malformed response instead of throwing.

## News API Setup

- **NewsAPI**: get a key at [newsapi.org](https://newsapi.org), set
  `NEWS_API_KEY`.
- **GNews**: get a key at [gnews.io](https://gnews.io), set
  `GNEWS_API_KEY`.
- **RSS**: no key needed — edit the feed list in
  `services/news/providers/rssProvider.ts`.
- **YouTube**: get a key in Google Cloud Console (YouTube Data API v3),
  set `YOUTUBE_API_KEY`, and add channel IDs to `MONITORED_CHANNELS` in
  `services/news/providers/youtubeProvider.ts`.

Only metadata + a short description/snippet is ever fetched or stored —
full article bodies and videos are never persisted (see
[Content & Copyright Policy](#content--copyright-policy)).

## Resend (Email) Setup

1. Create an account and API key at [resend.com](https://resend.com).
2. Set `RESEND_API_KEY` and `EMAIL_FROM` (a verified sending address).
3. Without these, `services/notifications/email/emailService.ts` logs the
   would-be email to the console instead of sending it, so digest flows
   remain fully testable locally.

## WhatsApp Cloud API Setup

1. Create a Meta developer app with the WhatsApp product enabled.
2. Set `WHATSAPP_ACCESS_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID`, and
   `WHATSAPP_BUSINESS_ACCOUNT_ID`.
3. Production sends outside a 24-hour customer service window require a
   pre-approved message template — see Meta's WhatsApp Business messaging
   policies before going live.
4. Without credentials, the UI and API clearly report "WhatsApp
   integration not configured" rather than failing silently.

## Cron / Background Jobs

**Local development:**
```bash
npm run ingest   # runs jobs/newsIngestionJob.ts once
npm run digest   # runs jobs/dailyDigestJob.ts once
```

**Production (Vercel):** `vercel.json` defines two crons —
`/api/ingestion/run` every 5 minutes and `/api/digest/send` daily. Set
`CRON_SECRET` in your environment and configure your scheduler to send
`Authorization: Bearer <CRON_SECRET>`; the routes reject unauthenticated
calls when `CRON_SECRET` is set.

The processing queue (`jobs/newsAnalysisJob.ts`) is implemented as a
simple in-memory/database-backed development queue by design — swap it
for Redis/BullMQ in production without touching any calling code, since
`enqueueAnalysis` / `drainQueue` is the only interface other modules use.

## Demo Mode

`lib/demoMode.ts` checks each integration's environment variables
independently, so you can mix and match — e.g. real Supabase + AI with
mocked notifications. With **nothing** configured, the app runs entirely
on `data/demoData.ts`: six realistic sample stories across multiple
publishers and topics, each with full claim/evidence/bias/transparency
data, clearly labeled `Demo Analysis` in the UI.

## Testing

```bash
npm test
```

Unit tests cover the bias-detection heuristic, claim-extraction heuristic,
transparency scoring math, feedback input validation, and the
`NewsAnalysisAgent` orchestrator's failure handling (see `__tests__/`).

## Deployment

1. Push to a Git repository and import it into
   [Vercel](https://vercel.com).
2. Add all required environment variables from `.env.example` in the
   Vercel project settings (never commit `.env.local`).
3. Vercel will pick up the `crons` defined in `vercel.json` automatically
   on a Pro plan or above.
4. Run the Supabase migration/seed against your production project before
   (or right after) the first deploy.

## Content & Copyright Policy

TruthLens AI does **not** scrape, store, or reproduce full publisher
articles or videos. `news_items` stores only metadata (title, source URL,
publisher, timestamps, thumbnail). AI processing uses short
descriptions/snippets only, and any transcript fetched for a YouTube video
is used transiently for analysis and never persisted. "Read Original
Source" always links out to the publisher's own site.

> AI-generated verification is an assistive analysis and should not be
> considered an absolute determination of truth. Original reporting
> belongs to the respective publishers. TruthLens AI provides summaries,
> analysis, and links to original sources.
