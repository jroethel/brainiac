# Architecture Research

**Domain:** Personal Knowledge Pipeline / Highlight Aggregator
**Researched:** 2026-03-07
**Confidence:** HIGH

## Standard Architecture

### System Overview

```
┌─────────────────────────────────────────────────────────────────────┐
│                        CAPTURE LAYER                                 │
│  ┌───────────┐  ┌───────────┐  ┌───────────┐  ┌───────────┐        │
│  │ Twitter   │  │ Reddit    │  │ YouTube   │  │ Obsidian  │        │
│  │ Connector │  │ Connector │  │ Connector │  │ Watcher   │        │
│  └─────┬─────┘  └─────┬─────┘  └─────┬─────┘  └─────┬─────┘        │
│        │              │              │              │                │
│        └──────────────┴──────────────┴──────────────┘                │
│                              │                                       │
├──────────────────────────────┼───────────────────────────────────────┤
│                    INTELLIGENCE LAYER                                 │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐               │
│  │ Normalizer   │  │ Categorizer  │  │ Linker       │               │
│  │ (→ markdown) │  │ (→ category) │  │ (→ backlinks)│               │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘               │
│         └─────────────────┴─────────────────┘                        │
│                              │                                       │
├──────────────────────────────┼───────────────────────────────────────┤
│                       STORAGE LAYER                                   │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐               │
│  │ SQLite       │  │ ChromaDB     │  │ File System  │               │
│  │ (structured) │  │ (embeddings) │  │ (Obsidian)   │               │
│  └──────────────┘  └──────────────┘  └──────────────┘               │
│                              │                                       │
├──────────────────────────────┼───────────────────────────────────────┤
│                       ACCESS LAYER                                    │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐               │
│  │ Web Frontend │  │ MCP Server   │  │ Obsidian     │               │
│  │ (Next.js)    │  │ (agents/bot) │  │ (vault read) │               │
│  └──────────────┘  └──────────────┘  └──────────────┘               │
└─────────────────────────────────────────────────────────────────────┘
```

### Component Responsibilities

| Component | Responsibility | Typical Implementation |
|-----------|----------------|------------------------|
| Platform Connectors | Auth, poll, fetch bookmarks/saves from each platform | One module per platform. Multiple capture methods per platform (see Twitter Multi-Path below). Scheduled via node-cron. |
| Normalizer | Convert raw API responses to unified internal format + markdown | Platform-specific parsers → common Content schema → markdown renderer |
| Categorizer | Assign content to knowledge categories | LLM-based classification with category definitions as context. Fallback: keyword matching. |
| Linker | Find and create semantic connections between content | Generate embeddings → ChromaDB similarity search → create links above threshold |
| SQLite DB | Source of truth for all content, categories, links, config | Drizzle ORM schema. Tables: content, categories, links, sources, sync_state. |
| ChromaDB | Store and query content embeddings | Collection per category or single collection with metadata filtering. |
| Obsidian Sync | Write/update markdown files in vault | File system writes to vault directory. One file per content item. Category = subdirectory. |
| MCP Server | Expose knowledge to AI agents | Tools: search, get_content, add_content, get_links. Resources: categories, recent. |
| Web Frontend | Dashboard for monitoring and management | Next.js app with API routes. Status, browse, config, manual triggers. |

## Recommended Project Structure

```
src/
├── connectors/          # Platform-specific ingestion
│   ├── twitter.ts       # Twitter/X bookmarks connector
│   ├── reddit.ts        # Reddit saved posts connector
│   ├── youtube.ts       # YouTube playlist connector
│   └── obsidian.ts      # Obsidian vault file watcher
├── pipeline/            # Content processing pipeline
│   ├── normalizer.ts    # Raw → unified Content format
│   ├── categorizer.ts   # Content → category assignment
│   ├── embedder.ts      # Content → vector embeddings
│   └── linker.ts        # Find + create semantic links
├── storage/             # Data persistence
│   ├── db.ts            # SQLite connection + drizzle setup
│   ├── schema.ts        # Database schema definitions
│   ├── vector.ts        # ChromaDB client
│   └── vault.ts         # Obsidian vault file operations
├── mcp/                 # MCP server
│   ├── server.ts        # MCP server setup
│   ├── tools.ts         # MCP tool definitions
│   └── resources.ts     # MCP resource definitions
├── web/                 # Next.js web frontend
│   ├── app/             # App router pages
│   ├── components/      # React components
│   └── api/             # API routes
├── config/              # Configuration
│   ├── categories.ts    # Category definitions
│   ├── platforms.ts     # Platform connection configs
│   └── settings.ts      # Global settings
├── scheduler/           # Polling orchestration
│   └── cron.ts          # Scheduled jobs
└── shared/              # Shared types and utilities
    ├── types.ts          # Core type definitions
    └── utils.ts          # Shared utilities
```

### Structure Rationale

- **connectors/:** One file per platform. Each implements a common interface (poll, fetch, normalize). Isolated auth handling.
- **pipeline/:** Sequential processing stages. Each stage is independently testable. Pipeline is: fetch → normalize → categorize → embed → link.
- **storage/:** Separated by storage type. DB for structured data, vector for embeddings, vault for Obsidian files.
- **mcp/:** Isolated MCP server. Can run as separate process or integrated.
- **web/:** Next.js standard structure. API routes serve as lightweight backend for dashboard.

## Architectural Patterns

### Pattern 1: Pipeline Processing

**What:** Content flows through sequential stages: fetch → normalize → categorize → store → embed → link → sync-to-vault.
**When to use:** All content ingestion follows this path.
**Trade-offs:** Simple to reason about and debug. Each stage can fail independently. Slightly slower than parallel processing but safer for single-user.

```typescript
async function processContent(raw: RawContent): Promise<void> {
  const normalized = await normalizer.normalize(raw);
  const categorized = await categorizer.categorize(normalized);
  const stored = await db.upsertContent(categorized);
  const embedded = await embedder.embed(stored);
  await vectorDb.upsert(embedded);
  const links = await linker.findLinks(stored);
  await db.createLinks(links);
  await vault.syncToObsidian(stored, links);
}
```

### Pattern 2: Connector Interface

**What:** Each platform connector implements a standard interface for fetching new content.
**When to use:** Adding any new platform source.
**Trade-offs:** Easy to add platforms. Requires per-platform auth handling.

```typescript
interface Connector {
  name: string;
  authenticate(): Promise<void>;
  fetchNew(since: Date): Promise<RawContent[]>;
  getSourceMetadata(item: RawContent): SourceMetadata;
}
```

### Pattern 3: Event-Driven Vault Sync

**What:** Database changes trigger Obsidian vault writes. Vault is a derived view, not source of truth.
**When to use:** Any content change that should appear in Obsidian.
**Trade-offs:** Vault is always consistent with DB. One-way sync (DB → vault) is simpler than bidirectional.

### Pattern 4: Multi-Path Capture (Twitter/X)

**What:** Multiple capture methods feed the same connector, addressing mobile vs. desktop and cost constraints.
**When to use:** Specifically for Twitter/X where the official API costs $100/mo and mobile app can't use browser extensions.
**Trade-offs:** More implementation surface, but avoids hard dependency on expensive API. Each path can fail independently.

**Capture paths (all feed into the same Twitter normalizer):**

| Path | Context | How It Works |
|------|---------|-------------|
| Internal API polling | Mobile + Desktop (primary) | Playwright session with your X cookies → poll internal GraphQL bookmarks endpoint on schedule |
| Discord share | Mobile (explicit + categorized) | Share tweet URL to Discord topic channel → bot picks up → routes to pipeline with category |
| Browser extension export | Desktop (backup) | ArchivlyX-style extension → export bookmarks as JSON/CSV → service imports |
| Official API v2 | Fallback / future | Paid Basic tier ($100/mo) → poll bookmarks endpoint → most reliable but costly |

```typescript
// Twitter connector aggregates from multiple capture paths
interface CaptureSource {
  name: string;
  fetchNew(since: Date): Promise<RawContent[]>;
}

class TwitterConnector implements Connector {
  private sources: CaptureSource[] = [
    new InternalApiSource(sessionCookies),  // primary
    new DiscordIngestSource('twitter'),      // explicit
    new ExtensionImportSource(importDir),    // backup
  ];

  async fetchNew(since: Date): Promise<RawContent[]> {
    const results = await Promise.allSettled(
      this.sources.map(s => s.fetchNew(since))
    );
    return deduplicateByUrl(results.flat());
  }
}
```

## Data Flow

### Ingestion Flow

```
[Scheduled Poll]
    ↓
[Connector] → fetches bookmarks/saves since last sync
    ↓
[Normalizer] → converts to unified Content format
    ↓
[Deduplicator] → checks URL + content hash against existing
    ↓
[Categorizer] → assigns category via LLM or rules
    ↓
[SQLite] → stores content + metadata + source info
    ↓
[Embedder] → generates text embedding via OpenAI/Gemini
    ↓
[ChromaDB] → stores embedding with content ID
    ↓
[Linker] → queries similar content, creates links above threshold
    ↓
[Vault Sync] → writes/updates markdown in Obsidian vault
```

### Query Flow (via MCP)

```
[AI Agent / Bot]
    ↓
[MCP Server] → receives tool call (search, get_content, etc.)
    ↓
[Query Router] → semantic search via ChromaDB OR structured via SQLite
    ↓
[Result Formatter] → returns content with links, metadata
    ↓
[AI Agent] → uses knowledge in response
```

### Key Data Flows

1. **Bookmark → Knowledge:** Platform bookmark → multi-path capture → normalize → categorize → store → embed → link → Obsidian file
2. **Mobile share → Knowledge:** Share to Discord channel → bot routes with category → normalize → store → embed → link → Obsidian file
3. **Query → Answer:** MCP tool call → semantic/structured search → formatted results → agent response
4. **Config change → Behavior:** Web dashboard → update category/threshold → polling/linking adapts

## Scaling Considerations

| Scale | Architecture Adjustments |
|-------|-----------------------------|
| 0-1k items | Current architecture is perfect. SQLite handles this trivially. |
| 1k-10k items | ChromaDB may need index optimization. Embedding generation should be batched. |
| 10k-50k items | Consider moving ChromaDB to persistent server mode. SQLite still fine with FTS5 indexes. |
| 50k+ items | Evaluate PostgreSQL + pgvector as unified solution. Unlikely for personal use. |

### Scaling Priorities

1. **First bottleneck:** Embedding generation cost/speed — batch embeddings, cache results, skip re-embedding unchanged content
2. **Second bottleneck:** ChromaDB query latency with large collections — partition by category, use metadata filtering

## Anti-Patterns

### Anti-Pattern 1: Obsidian as Source of Truth

**What people do:** Write to Obsidian first, then try to sync from vault to database.
**Why it's wrong:** Bidirectional vault sync is extremely complex. File renames, moves, manual edits, plugin modifications all create conflicts.
**Do this instead:** Database is source of truth. Obsidian vault is a derived output. One-way sync: DB → vault.

### Anti-Pattern 2: Single Monolithic Process

**What people do:** Run everything (polling, web server, MCP) in one process.
**Why it's wrong:** One crash takes everything down. Long polling jobs block web requests.
**Do this instead:** Separate the polling scheduler from the web server. MCP server can be integrated or separate.

### Anti-Pattern 3: Real-Time Everything

**What people do:** WebSocket connections to platforms, real-time sync, instant updates.
**Why it's wrong:** APIs don't support it (Twitter/Reddit have no webhooks for bookmarks). Adds complexity for zero benefit in personal use.
**Do this instead:** Poll every 15-30 minutes. Plenty fast for personal knowledge management.

## Integration Points

### External Services

| Service | Integration Pattern | Notes |
|---------|---------------------|-------|
| Twitter/X (Internal API) | Playwright session → poll internal GraphQL bookmarks | Primary free path. Session cookies need periodic refresh. Covers mobile-bookmarked content. |
| Twitter/X (Official API v2) | OAuth 2.0 PKCE → poll bookmarks endpoint | Fallback. 15 req/15 min rate limit. Requires Basic tier ($100/mo). |
| Twitter/X (Discord share) | User shares tweet URL to Discord channel | Explicit mobile capture with category tagging. Requires Discord bot (future phase). |
| Reddit API | OAuth script-type → poll /user/{name}/saved | ~1000 saved items accessible. Pre-approval may be needed for new apps in 2025+. |
| YouTube Data API v3 | API key or OAuth → playlistItems.list | 10,000 quota units/day. Transcript via youtube-transcript lib (no quota). |
| Google Drive API | OAuth → files.list/get | For importing docs to knowledge base. |
| OpenAI API | API key → embeddings endpoint | text-embedding-3-small: $0.02/1M tokens. Very cost-effective. |
| ChromaDB | Local embedded or client-server | No external account needed. Runs locally. |

### Internal Boundaries

| Boundary | Communication | Notes |
|----------|---------------|-------|
| Connectors ↔ Pipeline | Function calls (in-process) | Connectors return RawContent, pipeline processes it |
| Pipeline ↔ Storage | Function calls via ORM/client | Drizzle for SQLite, ChromaDB client for vectors |
| Storage ↔ MCP | MCP SDK tool handlers query storage | MCP server imports storage modules directly |
| Storage ↔ Web | Next.js API routes query storage | Server components can access DB directly |
| Pipeline ↔ Vault | File system writes | gray-matter for frontmatter, direct file write |

## Sources

- Readwise architecture analysis
- MCP TypeScript SDK architecture patterns
- ChromaDB embedding storage documentation
- Obsidian developer documentation — vault file access
- Twitter API v2 rate limits and tier documentation

---
*Architecture research for: Personal Knowledge Pipeline*
*Researched: 2026-03-07*
