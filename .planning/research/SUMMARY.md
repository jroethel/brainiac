# Project Research Summary

**Project:** Brainiac
**Domain:** Personal Knowledge Pipeline / Highlight Aggregator
**Researched:** 2026-03-07
**Confidence:** HIGH

## Executive Summary

Brainiac is a personal knowledge pipeline that monitors bookmark/save activity across platforms (Twitter, Reddit, YouTube), auto-captures and categorizes content into 8 knowledge categories, builds semantic connections between related content, and surfaces knowledge through Obsidian vaults, a web dashboard, and an MCP server for AI agent access.

The recommended approach uses TypeScript/Node.js as the core stack with SQLite for structured data and ChromaDB for vector embeddings. The system follows a 4-layer architecture: Capture (platform connectors), Intelligence (normalize, categorize, link), Storage (SQLite + ChromaDB + filesystem), and Access (web frontend, MCP server, Obsidian vault). The database is source of truth; Obsidian vault is a derived output.

Key risks include Twitter capture path fragility (mitigated by multi-path strategy: internal API polling, Discord share, extension export), Reddit API application approval delays (2-4 weeks), embedding cost management, and the temptation to over-link content. All are manageable with the prevention strategies documented in PITFALLS.md.

## Key Findings

### Recommended Stack

TypeScript + Node.js as the universal language, enabling shared types across all layers. SQLite (via drizzle-orm) for structured data — zero-config, portable, perfect for single-user. ChromaDB for vector embeddings — lightweight, embeddable, runs locally. Next.js for the web dashboard.

**Core technologies:**
- TypeScript/Node.js 22 LTS: Universal language, async-first runtime
- SQLite + drizzle-orm: Structured data, zero-config, portable
- ChromaDB: Vector embeddings for semantic search/linking
- Next.js 15: Web dashboard with server components
- MCP TypeScript SDK 1.x: Official protocol implementation

### Expected Features

**Must have (table stakes):**
- Multi-platform bookmark sync (Twitter, Reddit)
- Content normalization to unified markdown
- Category-based organization (8 categories with attention levels)
- Obsidian vault sync (one-way: DB → vault)
- Deduplication across sources
- Scheduled polling (15-30 min intervals)
- Web dashboard for monitoring

**Should have (competitive):**
- Semantic auto-linking with confidence thresholds
- Entity extraction (people, topics, concepts)
- MCP server for AI agent access
- Tweet visual capture (CSS-accurate screenshots)
- Twitter thread/quote-tweet association

**Defer (v2+):**
- Discord bot integration
- NotebookLM curation pipeline
- Google Drive ingestion
- YouTube playlist monitoring

### Architecture Approach

Four-layer system with clear boundaries and one-way data flow. Database is source of truth. Content flows: Platform API → Connector → Normalizer → Categorizer → SQLite → Embedder → ChromaDB → Linker → Obsidian vault. Access via web frontend, MCP server, or direct Obsidian reading.

**Major components:**
1. Platform Connectors — one per source, common interface, OAuth handling
2. Processing Pipeline — normalize → categorize → embed → link
3. Storage Layer — SQLite (structured), ChromaDB (vectors), filesystem (Obsidian)
4. Access Layer — Next.js dashboard, MCP server, Obsidian vault

### Critical Pitfalls

1. **Twitter capture fragility** — No single path is 100% reliable. Multi-path capture (internal API + Discord share + extension + optional paid API) ensures resilience.
2. **Reddit API approval delay** — Apply immediately, takes 2-4 weeks.
3. **Obsidian as source of truth** — Don't do it. DB → vault is one-way. Bidirectional sync is a trap.
4. **Over-linking** — Start with high confidence threshold (0.85+), tune down. Cap max links per item.
5. **Session cookie expiry** — Internal API path needs auth health monitoring and alerting.

## Implications for Roadmap

### Phase 1: Foundation & Database
**Rationale:** Everything depends on the data model and project structure.
**Delivers:** Project scaffold, database schema, category system, configuration.
**Addresses:** Database backbone, category definitions, project structure.
**Avoids:** Pitfall 3 (establishes DB as source of truth from day one).

### Phase 2: Twitter/X Integration (Multi-Path Capture)
**Rationale:** Most-used capture source. Validates the full pipeline end-to-end.
**Delivers:** Twitter bookmarks → normalized → categorized → stored → Obsidian. Multiple capture paths: internal API polling (primary, free, covers mobile), Discord share (explicit categorized capture), extension import (desktop backup). Official API as optional paid fallback.
**Uses:** Playwright (internal API), content normalizer, deduplication across paths.
**Avoids:** Pitfall 1 (multi-path prevents single-point-of-failure), Pitfall 6 (auth health monitoring).

### Phase 3: Reddit Integration
**Rationale:** Second capture source. Validates multi-source deduplication.
**Delivers:** Reddit saved posts → normalized → categorized → stored → Obsidian.
**Uses:** snoowrap, deduplication logic.
**Avoids:** Pitfall 2 (credentials should be approved by now).

### Phase 4: Obsidian Vault Sync
**Rationale:** Primary reading surface. Needed to validate knowledge is usable.
**Delivers:** Markdown files per content item, category directories, frontmatter metadata.
**Implements:** One-way DB → vault sync, gray-matter markdown generation.

### Phase 5: Semantic Linking & Embeddings
**Rationale:** Core differentiator. Requires content volume from phases 2-3.
**Delivers:** ChromaDB embeddings, confidence-scored links, backlinks in Obsidian.
**Avoids:** Pitfall 4 (embedding costs), Pitfall 5 (over-linking).

### Phase 6: Web Dashboard
**Rationale:** Management and monitoring interface. Needs data to be useful.
**Delivers:** Status view, content browser, category management, manual trigger.
**Uses:** Next.js 15, server components.

### Phase 7: MCP Server
**Rationale:** Unified knowledge access for AI agents. Needs stable schema.
**Delivers:** MCP tools (search, get, add), resources (categories, recent).
**Uses:** @modelcontextprotocol/sdk.

### Phase 8: YouTube Integration
**Rationale:** Third platform. Lower priority per user, playlist-based capture.
**Delivers:** YouTube playlist monitoring, transcript extraction, content ingestion.
**Uses:** googleapis, youtube-transcript.

### Phase 9: Entity Extraction & Advanced Linking
**Rationale:** Enhancement to semantic linking. Requires volume and basic linking.
**Delivers:** Named entity extraction, entity-based linking, knowledge graph enrichment.

### Phase 10: Polling Service & Automation
**Rationale:** Tie it all together as a running service.
**Delivers:** Scheduled polling across all platforms, error handling, retry logic, service management.

### Phase Ordering Rationale

- Foundation first — everything depends on schema and project structure
- Twitter before Reddit — most-used source, validates full pipeline
- Reddit after Twitter — tests multi-source dedup, similar pattern but different API
- Obsidian sync after content exists — needs data to be useful
- Semantic linking after content volume — embeddings need critical mass
- Dashboard after data — needs something to show
- MCP after stable schema — consumers shouldn't deal with schema changes

### Research Flags

Phases likely needing deeper research during planning:
- **Phase 2 (Twitter):** Internal GraphQL API endpoint discovery, Playwright session management, multi-path dedup strategy
- **Phase 5 (Semantic Linking):** Embedding model comparison, ChromaDB optimization, confidence threshold tuning
- **Phase 7 (MCP):** MCP SDK best practices, tool design patterns

Phases with standard patterns (skip research-phase):
- **Phase 1 (Foundation):** Standard TypeScript project setup
- **Phase 3 (Reddit):** Well-documented, similar to Twitter pattern
- **Phase 4 (Obsidian):** File system writes with gray-matter, straightforward
- **Phase 6 (Dashboard):** Standard Next.js CRUD app

## Confidence Assessment

| Area | Confidence | Notes |
|------|------------|-------|
| Stack | HIGH | Well-established technologies, all with active maintenance and documentation |
| Features | HIGH | Clear user requirements from deep questioning, validated against competitors |
| Architecture | HIGH | Standard pipeline pattern, proven in similar systems (Readwise, Omnivore) |
| Pitfalls | HIGH | Researched from community experience, API documentation, and pricing pages |

**Overall confidence:** HIGH

### Gaps to Address

- Twitter API tier needed for bookmarks — $100/mo Basic tier is optional fallback, not required
- Multi-path Twitter capture session management — how often do internal API cookies expire?
- Reddit API application approval timeline — submit early, track status
- ChromaDB performance at 10k+ embeddings — benchmark during Phase 5
- NotebookLM API availability — currently limited, may improve by the time Phase 10+ is reached

## Sources

### Primary (HIGH confidence)
- Twitter/X API v2 documentation — bookmarks endpoint, OAuth 2.0, rate limits, tier pricing
- Reddit API documentation — saved posts, OAuth script-type, pre-approval requirements
- YouTube Data API v3 documentation — playlistItems, captions
- MCP TypeScript SDK (github.com/modelcontextprotocol/typescript-sdk) — v1.x API reference
- ChromaDB documentation — embedding storage, persistence, querying

### Secondary (MEDIUM confidence)
- Readwise, Screvi, Matter, Omnivore feature analysis — competitor research
- Community discussions on PKM architecture patterns
- OpenAI embedding pricing and model comparison

### Tertiary (LOW confidence)
- NotebookLM API surface — limited documentation, may change
- Snipd Obsidian plugin reliability — community reports, no official API

---
*Research completed: 2026-03-07*
*Ready for roadmap: yes*
