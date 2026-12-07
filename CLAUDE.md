# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Agent Scout is a multi-agent veille platform. Each agent fetches content from sources, synthesizes it via Ollama Cloud (DeepSeek V4.1 Flash), and sends HTML email digests via Resend. All user-facing text is in French.

**Two agent pipelines:**
- **Standard pipeline** (`runAgent`) — Fetch sources → synthesize → render HTML → send email. Used by: tech-ai, luxe-digital, skills-radar.
- **Bourse pipeline** (`runBourseScout`) — Scrape portfolio → diff against previous state → send change email if different. Used by: bourse-scout, higgons-scout, maugey-scout, dunand-scout.

## Commands

```bash
npm run build              # TypeScript compilation (tsc)
npm start                  # Run tech-ai (default)
npm run start:luxe         # Run luxe-digital
npm run start:bourse       # Run bourse-scout (Schang)
npm run start:higgons      # Run higgons-scout
npm run start:maugey       # Run maugey-scout
npm run start:dunand       # Run dunand-scout
npm test                   # Run all tests (vitest run)
npm run test:watch         # Run tests in watch mode
npx vitest run tests/shared/render.test.ts  # Run single test file
npx tsc --noEmit           # Type-check without emitting
docker compose up -d       # Start VPS services (Ollama + API bridge)
```

## Architecture

**Entry point:** `src/index.ts` — CLI dispatcher with `--agent` flag. Routes to `runAgent` (standard) or `runBourseScout` (bourse) based on agent name.

### Standard pipeline (`src/shared/run-agent.ts`)

1. Fetch all sources in parallel (`Promise.allSettled` — failures don't stop others)
1b. Optional `config.enrich` post-processing: the luxe agent uses it to resolve the brand site behind each digital operation (`resolveExperienceUrls`). A failure there never aborts the run
2. If zero items, skip email
3. Synthesize via Ollama Cloud → Zod-validated `SynthesisData` (`src/shared/synthesize.ts` → `server/`)
4. Render deterministic HTML from `SynthesisData` (`src/shared/render.ts`)
5. Wrap in email template (`src/shared/send-email.ts`) with per-agent branding
6. Send via Resend

### Bourse pipeline (`src/bourse/run-bourse.ts`)

1. Scrape portfolio from WordPress API (`src/bourse/scrape.ts`)
2. Load previous state from JSON file (`src/bourse/persistence.ts`)
3. First run → save state + send init email. Subsequent → compute diff (`src/bourse/diff.ts`)
4. If changes detected → build change email (`src/bourse/email.ts`) + send via Resend + save state
5. No changes → just save state, no email

### Synthesis pipeline (Zod + deterministic rendering)

The LLM returns JSON validated against `SynthesisSchema` (`src/shared/synthesis-schema.ts`). If validation fails, synthesize retries up to 3 times (correction prompt, then reduced items). The validated `SynthesisData` is rendered to HTML by `render.ts` — the LLM never generates HTML directly.

`SynthesisData` structure: `{ sections: [{ title, type: "standard"|"trend", items }] }`
- Standard items: `{ title, url, context, author?, source, score?, tags?[], highlights?[] }`
- Trend items: `{ title, context, citations: [{ text, source, url }] }`

### Directory structure

```
src/
├── shared/           # Types, synthesize, render, email, run-agent, date-filter, synthesis-schema
├── sources/          # Fetch modules (Bluesky, HN, Reddit, Twitter, RSS, Awwwards, Mastodon, DevTo, Lobsters, TerminalFeed)
├── agents/           # Agent configs (tech-ai, luxe-digital, bourse-scout with 4 variants)
├── bourse/           # Bourse-specific: scrape, diff, persistence, email, run-bourse, types
└── index.ts          # CLI entry point (dispatches to standard or bourse pipeline)
```

### Agent configs

| Agent | Entry | Sources | Sections |
|---|---|---|---|
| **tech-ai** | `src/agents/tech-ai.ts` | Bluesky, HN, Mastodon, DevTo, RSS, TerminalFeed (GitHub), Lobste.rs | À lire absolument, Nouveaux Outils, Tendances |
| **luxe-digital** | `src/agents/luxe-digital.ts` | RSS (Luxury Daily, Luxury Roundtable, WWD, Vogue, Hypebeast, Highsnobiety, Retail Dive, Hodinkee, Road to VR), Bluesky, plus a web-search enrichment that resolves the brand site behind each operation | Expériences à visiter, Activations Digitales, Innovations Luxe, Tendances |
| **skills-radar** | `src/agents/skills-radar.ts` | GitHub Search (repos `skills agent` créés sous 24 h, triés par étoiles, sans plancher de stars) | Skills les plus étoilés |
| **bourse-scout** (×4) | `src/agents/bourse-scout.ts` | WordPress API (bourse-portefeuille-conseil.fr) | Portfolio change tracking |

### Source modules

| Module | API | Auth | Notes |
|---|---|---|---|
| `fetch-bluesky.ts` | AT Protocol `app.bsky.feed.searchPosts` | Optional `BLUESKY_HANDLE` + `BLUESKY_APP_PASSWORD` | Authenticates via `createSession` if credentials provided |
| `fetch-hackernews.ts` | Algolia HN search | None | Queries run sequentially, results deduplicated by URL |
| `fetch-reddit.ts` | Reddit OAuth2 (`oauth.reddit.com`) | `REDDIT_CLIENT_ID` + `REDDIT_CLIENT_SECRET` | **Not wired into any agent**: Reddit answers 403 with an HTML challenge page to a datacenter IP even with a valid token. `client_credentials` token cached for the run; module and tests kept |
| `fetch-twitter.ts` | Apify `apidojo~tweet-scraper` | `APIFY_API_KEY` | Synchronous run, 15s timeout, 10 items max |
| `fetch-rss.ts` | RSS 2.0 / Atom feeds | None | Uses `fast-xml-parser`, deduplicates by URL across feeds |
| `fetch-awwwards.ts` | Awwwards award galleries (`luxury`, `fashion`, `jewelry`, `beauty`) | None | **Not wired into any agent**: the luxe veille targets operations the award galleries do not cover. Scrapes the live URL of each awarded site; module and tests kept |
| `resolve-experience.ts` | Brave Search API, DuckDuckGo fallback | `BRAVE_API_KEY` (optional) | Not a source: the luxe agent's `enrich` hook. The press never links to the experience itself, so this searches the brand site behind each digital operation and attaches it as `experienceUrl`. Keeps only a result whose host starts with (or contains) a significant word of the title |
| `fetch-mastodon.ts` | Mastodon `/api/v2/search` | None | Searches hashtags on mastodon.social |
| `fetch-devto.ts` | Dev.to `/api/articles` | None | Searches by tags, 24h date filter |
| `fetch-lobsters.ts` | Lobste.rs `/hottest.json` | None | No date filter (already curated), 24h client-side filter |
| `fetch-terminalfeed.ts` | GitHub `/search/repositories` | None | Trending repos via GitHub API, 24h date filter. Optional `qualifiers` argument replaces the default `stars:>10` floor; skills-radar passes `skills agent in:name,description` because a 10-star floor returned only 1 repo per day |

Most source modules use `getSinceTimestamp()` from `src/shared/date-filter.ts` for 24h filtering. `fetch-rss.ts` takes a per-agent window, set to 24 h for both agents because each now runs once a day; widen it only if a cadence becomes weekly, otherwise the same news repeats in consecutive digests. `fetch-reddit.ts` uses the Reddit `t=` parameter but is currently unwired.

### VPS (Docker)

`server/` — Express bridge (`index.js`) exposing `POST /generate`, proxying to Ollama at `http://ollama:11434/api/generate`. Model: `deepseek-v4.1-flash:cloud`. Secured via `x-api-key` header. Docker Compose orchestrates `ollama` + `api-bridge` on an internal network.

### Email

`src/shared/send-email.ts` — `buildEmailHtml()` wraps rendered sections in an iOS-styled HTML template with per-agent `EmailBranding`. `sendEmail()` uses the Resend SDK.

## Testing Pattern

Tests use Vitest with `globals: true` and `environment: "node"`. Test structure mirrors `src/`:

```
tests/
├── agents/      # tech-ai.test.ts, luxe-digital.test.ts, run-agent.test.ts
├── bourse/      # diff.test.ts, persistence.test.ts, scrape.test.ts
├── shared/      # render.test.ts, synthesize.test.ts, synthesis-schema.test.ts, send-email.test.ts, date-filter.test.ts, types.test.ts
└── sources/     # fetch-bluesky.test.ts, fetch-hackernews.test.ts, fetch-reddit.test.ts, fetch-rss.test.ts, fetch-twitter.test.ts, fetch-awwwards.test.ts, resolve-experience.test.ts
```

Mocking: `vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(new Response(...))` for external API calls. The `resend` module is mocked at module level with `vi.mock("resend", ...)`.

## Environment Variables

Required: `VPS_URL`, `RESEND_API_KEY`, `RESEND_TO`
Optional: `API_KEY` (VPS auth), `RESEND_FROM` (default: `onboarding@resend.dev`), `BLUESKY_HANDLE`, `BLUESKY_APP_PASSWORD`, `APIFY_API_KEY`, `BRAVE_API_KEY`, `REDDIT_CLIENT_ID`, `REDDIT_CLIENT_SECRET`, `REDDIT_USER_AGENT`, `BOURSE_PORTFOLIO_URL`, `HIGGONS_PORTFOLIO_URL`, `MAUGEY_PORTFOLIO_URL`, `DUNAND_PORTFOLIO_URL`, `BOURSE_STATE_PATH`, `HIGGONS_STATE_PATH`, `MAUGEY_STATE_PATH`, `DUNAND_STATE_PATH`

## Key Constraints

- Ollama runs in Docker; Express bridge on port 3000 proxies requests with API key auth
- All fetch modules return `SourceResult` with graceful error handling (never throw — errors go in the `error` field)
- Email HTML uses inline styles only (no CSS classes) for email client compatibility
- `systemPrompt` is per-agent (not hardcoded in synthesize) — each agent defines its own sections and tone
- Synthesis output is validated via Zod (`SynthesisSchema`) before rendering — the LLM never generates HTML
- Bourse agents use a separate pipeline (scrape → diff → email) with JSON state persistence in `data/`
- Every failed run sends an alert email (`src/shared/alert.ts`, called from `src/index.ts`), including an unknown agent name: a silent failure used to leave nothing but an unread log file
- Cron (VPS crontab, Paris time — these are the real entries, not the ones this doc used to claim):
  - `35 8 * * *` tech-ai (1×/jour)
  - `20 9 * * *` skills-radar (1×/jour — installée de façon idempotente par le workflow de déploiement)
  - `30 14 * * *` luxe-digital (1×/jour)
  - `0 18 * * *` bourse-scout (1×/jour)
  - `5 18 * * *` higgons-scout (1×/jour)
  - `10 18 * * *` maugey-scout (1×/jour)
  - `15 18 * * *` dunand-scout (1×/jour)
- `cron-run.sh` accepts both `--agent name` and `--agent=name`; reading only `$1` made every cron run fail with `Unknown agent: "--agent"` between 27/09 and 13/10 without a single alert

## VPS

- **IP**: 46.225.59.42
- **API Bridge**: currently `http://46.225.59.42:3001` in production. `docker-compose.yml` in this repo maps **8000**, so the next deploy moves it: update `VPS_URL` in the VPS `.env` to `http://localhost:8000` in the same window, or every agent fails with a connection error
- **Health check**: `curl http://46.225.59.42:3001/health` (switch to 8000 once deployed)
- **SSH**: `ssh root@46.225.59.42`
- **API Key**: Set in `API_KEY` env var

## Deployment

- **GitHub Actions**: `.github/workflows/deploy.yml` — push to `main` triggers test + SSH deploy
- **Deploy process**: SSH to VPS → git pull → npm ci → npm run build → docker compose up -d --build → health check → post-deploy run of `tech-ai` and `bourse-scout` (one real digest per pipeline, non-blocking so a flaky source cannot fail the deploy)
- **Deploy path on VPS**: `/opt/agent-scout`