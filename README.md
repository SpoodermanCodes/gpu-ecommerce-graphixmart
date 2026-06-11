# Duncan — GPU Store

A full stack ecommerce app for buying graphics cards. Built with Next.js 14, TypeScript, PostgreSQL + pgvector, and OpenAI.

Not a tutorial clone. Every feature is actually wired up.

![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=flat&logo=typescript&logoColor=white)
![Next.js](https://img.shields.io/badge/Next.js-000?style=flat&logo=next.js)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-316192?style=flat&logo=postgresql&logoColor=white)

---

## What it does

**Search that actually works** — type "best GPU for 4K gaming under $800" and it understands what you mean. Uses OpenAI embeddings stored in pgvector, not just SQL LIKE queries.

**Price history charts** — every product has a 30-day price history seeded in, and a cron job snapshots prices every 6 hours going forward. Charts are interactive.

**Compare page** — select up to 4 GPUs, see a side-by-side spec table and overlaid price history graph.

**AI assistant (RAG)** — floating chat widget. Ask it anything about the catalog. It retrieves the most relevant GPUs from the DB and feeds them to GPT-4o-mini as context before answering.

**Support forum** — users can post questions, anyone can reply. Admin replies get a highlighted "Official Response" badge. Thread statuses: open, resolved, closed.

**Driver downloads** — each GPU links directly to the manufacturer's official driver page. Nothing is hosted locally.

**Background jobs** — Inngest handles a price snapshot cron (every 6h) and embedding generation when a new product is created. Zero polling, event-driven.

---

## Tech stack

| Layer | Tech |
|---|---|
| Framework | Next.js 14 App Router |
| Language | TypeScript end-to-end |
| Database | PostgreSQL via Neon (free tier) |
| Vector search | pgvector + OpenAI `text-embedding-3-small` |
| RAG | OpenAI `gpt-4o-mini` + in-house retrieval |
| ORM | Drizzle ORM |
| Cache | Upstash Redis |
| Background jobs | Inngest |
| Auth | NextAuth v4 (credentials) |
| Styling | Tailwind CSS |
| Charts | Recharts |

---

## Getting started

### 1. Clone and install

```bash
git clone https://github.com/SpoodermanCodes/duncan.git
cd duncan
npm install
```

### 2. Set up services (all free tiers)

- **Database**: [neon.tech](https://neon.tech) — create a project, enable the pgvector extension
- **Redis**: [upstash.com](https://upstash.com) — create a Redis database
- **OpenAI**: [platform.openai.com](https://platform.openai.com) — get an API key, set a $5 spend cap
- **Inngest**: [inngest.com](https://inngest.com) — create an app, grab the event key and signing key

### 3. Configure environment

```bash
cp .env.example .env.local
```

Fill in all values in `.env.local`.

Enable pgvector on your Neon DB:
```sql
CREATE EXTENSION IF NOT EXISTS vector;
```

### 4. Run migrations and seed

```bash
npm run db:generate
npm run db:migrate
npm run db:seed
```

The seed script embeds all 12 GPUs using OpenAI and inserts 30 days of price history. Costs a few cents in OpenAI credits.

Default admin account after seeding:
- Email: `admin@duncan.dev`
- Password: `admin123`

### 5. Start dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Project structure

```
src/
├── app/                    # Next.js App Router pages and API routes
│   ├── api/
│   │   ├── auth/           # NextAuth handler
│   │   ├── forum/          # Forum CRUD
│   │   ├── inngest/        # Background job serve endpoint
│   │   ├── prices/         # Price history by product
│   │   ├── products/       # Product listing and single product
│   │   ├── rag/            # AI assistant endpoint
│   │   ├── recommendations/# Similar products
│   │   ├── register/       # User registration
│   │   └── search/         # Vector search endpoint
│   ├── compare/            # GPU comparison page
│   ├── drivers/            # Driver download redirects
│   ├── forum/              # Forum pages
│   ├── login/
│   ├── products/           # Product listing and detail pages
│   └── register/
├── components/
│   ├── layout/             # Navbar
│   ├── products/           # ProductCard, PriceChart, CompareChart, Filters
│   ├── search/             # SearchBar, RAGAssistant
│   └── ui/                 # Button, Input, Badge
├── lib/
│   ├── auth.ts             # NextAuth config
│   ├── db/                 # Drizzle client and schema
│   ├── jobs/               # Inngest functions (cron + embedding job)
│   ├── openai.ts           # OpenAI client and embedding utils
│   ├── rag/                # RAG pipeline
│   ├── redis.ts            # Upstash Redis client
│   ├── search/             # pgvector search and recommendations
│   └── utils.ts            # Helpers
├── types/                  # Shared TypeScript types
└── scripts/
    └── seed.ts             # Database seeding with embeddings
```

---

## How the vector search works

1. At seed time, each GPU's name + description + specs get concatenated into a text string and embedded via `text-embedding-3-small`
2. The 1536-dimensional embedding is stored in a `vector` column in Postgres via pgvector
3. When a user searches, their query gets embedded the same way
4. A cosine similarity query (`<=>` operator) finds the nearest neighbors
5. Filters (brand, price, VRAM) are applied in the same SQL query before ranking

This means searching "card for running Stable Diffusion" correctly returns the Intel Arc A770 (16GB at low price) and RTX cards — not just results that contain the literal words.

## How the RAG assistant works

1. User asks a question
2. Question is embedded → top 5 most relevant GPUs are retrieved via pgvector
3. GPU specs are formatted into a context block
4. Context + question are sent to `gpt-4o-mini` with a system prompt
5. Response and source products are returned to the frontend

The model never makes up specs — it can only answer based on what's in the DB.

---

## Deployment

Works out of the box on Vercel. Just add all env vars to the Vercel project settings.

For Inngest background jobs to work in production, add your production URL to the Inngest dashboard as the serve endpoint.

---

## Cost estimate (monthly)

Running this as a portfolio project costs essentially nothing:

| Service | Cost |
|---|---|
| Neon (DB) | Free |
| Upstash Redis | Free |
| Vercel | Free |
| Inngest | Free |
| OpenAI (embeddings at seed time) | ~$0.01 one-time |
| OpenAI (RAG queries) | ~$0.01–0.05 per query |

Set a $5/month spend cap on OpenAI and you'll never be surprised.
