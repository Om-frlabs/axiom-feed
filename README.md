<div align="center">

# ◈ Axiom Feed

**Personalized AI content intelligence platform — reads your behavior, learns your interests, and curates a feed that gets smarter with every interaction.**

[![Next.js](https://img.shields.io/badge/Next.js-14-black?style=flat-square&logo=next.js)](https://nextjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-strict-3b82f6?style=flat-square&logo=typescript)](https://typescriptlang.org)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-pgvector-336791?style=flat-square&logo=postgresql)](https://github.com/pgvector/pgvector)
[![OpenAI](https://img.shields.io/badge/OpenAI-embeddings-10b981?style=flat-square&logo=openai)](https://platform.openai.com)
[![License](https://img.shields.io/badge/license-MIT-a78bfa?style=flat-square)](LICENSE)

</div>

---

## What is this?

Axiom Feed is a full-stack AI-powered news aggregator that learns what you care about. It ingests RSS feeds, generates semantic embeddings for every article, and builds a personal interest vector that evolves with every article you read, bookmark, or skip.

The more you use it, the better it gets — backed by real vector math, not just tag matching.

---

## Features

- **Personalized For You feed** — ranked by cosine similarity between your interest vector and each article's embedding
- **Interest vector learning** — every interaction (read, bookmark, upvote, skip) updates your profile using exponentially weighted moving average
- **Cold start onboarding** — pick topics on first visit, interest vector seeded from topic centroids immediately
- **3 feed modes** — For You · Latest · Trending
- **In-app article reader** — full content, reading progress bar, related articles panel
- **Semantic search** — hybrid vector + PostgreSQL full-text search
- **RSS source manager** — add any feed, validate before subscribing, toggle on/off
- **Serendipity engine** — discover high-engagement articles outside your usual interests
- **Reading stats dashboard** — weekly chart, topic radar, reading streak
- **Bookmarks** — save articles, filter by topic/source/date
- **Scheduled ingestion** — RSS feeds ingested automatically every 15 minutes

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 14 App Router (TypeScript strict) |
| Database | PostgreSQL + pgvector |
| ORM | Prisma |
| Embeddings | OpenAI `text-embedding-3-small` (1536 dims) |
| Auth | NextAuth.js v5 (credentials + GitHub OAuth) |
| Styling | Tailwind CSS |
| RSS Parsing | `rss-parser` + `cheerio` |
| State | Zustand |
| Charts | Recharts |

---

## How the AI works

```
New article ingested from RSS
          ↓
  Generate embedding via OpenAI
  title + description + content[:1500]
          ↓
  Store as vector(1536) in pgvector
          ↓
  User reads / bookmarks / skips article
          ↓
  Update interest vector:
  new = normalize(old × 0.85 + article_embedding × weight × 0.15)
          ↓
  Feed ranking query:
  score = (cosine_similarity × 0.6) + (recency_decay × 0.3) + (diversity × 0.1)
          ↓
  Ranked, personalized feed
```

**Interaction weights:**

| Action | Weight |
|---|---|
| Opened / read | +1.0 |
| Read >60% | +2.0 |
| Bookmarked | +3.0 |
| Shared | +2.5 |
| Upvoted | +3.0 |
| Downvoted | -3.0 |
| Skipped | -0.5 |
| Per 30s read time | +0.3 |

---

## Project Structure

```
axiom-feed/
├── app/
│   ├── (auth)/login/             # Login page
│   ├── (auth)/register/          # Register page
│   ├── onboarding/               # Topic selection → seeds interest vector
│   ├── feed/                     # Main feed (For You / Latest / Trending)
│   ├── article/[id]/             # In-app article reader
│   ├── sources/                  # RSS source manager
│   ├── saved/                    # Bookmarks
│   ├── discover/                 # Serendipity engine
│   ├── search/                   # Semantic search
│   ├── stats/                    # Reading analytics
│   └── api/                      # 18 API route handlers
├── components/
│   ├── ui/                       # Button, Badge, Modal, Tooltip, MatchScore
│   ├── layout/                   # Sidebar, TopBar, MobileNav
│   ├── feed/                     # ArticleCard, FeedTabs, Skeleton
│   ├── article/                  # Reader, ReadingProgress, RelatedArticles
│   ├── onboarding/               # TopicPicker, OnboardingProgress
│   ├── sources/                  # SourceCard, AddSourceModal, SourceStats
│   ├── stats/                    # StatCard, ReadingChart, TopicsRadar
│   └── search/                   # SearchBar, SearchResults
├── lib/
│   ├── embeddings.ts             # OpenAI embed + vector math
│   ├── rss.ts                    # RSS parser + cheerio scraper
│   ├── ingestion.ts              # Article ingestion pipeline
│   ├── ranking.ts                # Feed scoring algorithm
│   ├── interests.ts              # Interest vector EWMA updates
│   ├── cron.ts                   # Scheduled RSS ingestion
│   └── auth.ts                   # NextAuth config
├── hooks/                        # useFeed, useInteraction, useReadingProgress, useSearch
├── store/                        # Zustand feed store
├── types/                        # TypeScript interfaces
└── prisma/
    └── schema.prisma             # 10 models, pgvector columns, indexes
```

---

## Local Setup

### Prerequisites
- Node.js 18+
- PostgreSQL 14+ with [pgvector](https://github.com/pgvector/pgvector) extension
- OpenAI API key

### 1. Clone and install

```bash
git clone https://github.com/Om-frlabs/axiom-feed.git
cd axiom-feed
npm install
```

### 2. Configure environment

```bash
cp .env.example .env
```

Fill in `.env`:

```env
DATABASE_URL="postgresql://postgres:yourpassword@localhost:5432/axiomfeed"
NEXTAUTH_SECRET="your-secret"
NEXTAUTH_URL="http://localhost:3000"
OPENAI_API_KEY="sk-..."
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

### 3. Set up database

```bash
# Enable pgvector in PostgreSQL
psql -U postgres -c "CREATE DATABASE axiomfeed;"
psql -U postgres -d axiomfeed -c "CREATE EXTENSION vector;"

# Run migrations
npx prisma migrate dev --name init
```

### 4. Start the app

```bash
npm run dev
# → http://localhost:3000
```

Register an account, pick your topics on the onboarding screen, and add RSS feeds from the Sources page.

---

## API Routes

| Method | Route | Description |
|---|---|---|
| GET | `/api/feed` | Personalized ranked feed |
| GET | `/api/feed/latest` | Chronological feed |
| GET | `/api/feed/trending` | Trending by engagement |
| POST | `/api/interactions` | Record interaction + update interest vector |
| GET | `/api/articles/[id]` | Article + related articles |
| POST/GET/DELETE | `/api/bookmarks` | Bookmark management |
| GET/POST/PATCH/DELETE | `/api/sources` | Source management |
| GET | `/api/sources/suggest` | AI-suggested sources |
| POST | `/api/sources/validate` | Validate RSS URL |
| GET | `/api/search` | Hybrid semantic + text search |
| GET | `/api/stats` | Reading analytics |
| GET | `/api/discover` | Serendipity feed |
| POST | `/api/onboarding` | Seed interest vector from topics |
| POST | `/api/ingest` | Manual ingestion trigger |

---

## Environment Variables

```env
DATABASE_URL          # PostgreSQL connection string
NEXTAUTH_SECRET       # Random string for session encryption
NEXTAUTH_URL          # App URL (http://localhost:3000 for local)
OPENAI_API_KEY        # For generating article + query embeddings
GITHUB_CLIENT_ID      # Optional: GitHub OAuth login
GITHUB_CLIENT_SECRET  # Optional: GitHub OAuth login
NEXT_PUBLIC_APP_URL   # Public app URL
INGEST_SECRET         # Secret for manual /api/ingest calls
```

---

## Built by

**Om Mishra** — Founder, [Fr Labs](https://github.com/Om-frlabs) · Mumbai, India 🇮🇳

---

<div align="center">
<sub>Next.js · PostgreSQL · pgvector · OpenAI · Prisma · NextAuth · Zustand · Recharts</sub>
</div>
