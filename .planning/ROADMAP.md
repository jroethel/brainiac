# Roadmap: Brainiac

**Created:** 2026-03-07
**Phases:** 8
**Requirements covered:** 48/48 (100%)
**Granularity:** Fine

## Overview

| # | Phase | Goal | Requirements | Success Criteria |
|---|-------|------|--------------|------------------|
| 1 | Foundation | Project scaffold, database, categories, config | FOUND-01..04, PROC-04 | 5 |
| 2 | Content Pipeline | Normalization, categorization, entity extraction | PROC-01..03, LEARN-01..02 | 4 |
| 3 | Twitter/X Integration | Multi-path capture + thread/visual processing | TWTR-01..08 | 5 |
| 4 | Obsidian Vault Sync | One-way DB → vault with existing structure compat | VAULT-01..06 | 4 |
| 5 | Semantic Linking | Embeddings, ChromaDB, confidence-scored links | LINK-01..06, LEARN-03..04 | 5 |
| 6 | Reddit + YouTube | Additional platform connectors | RDDT-01..03, YTUB-01..03 | 4 |
| 7 | Discord Bot + Scheduling | Nanobot setup, DM/channel capture, polling service | BOT-01..05, SCHED-01..03 | 5 |
| 8 | Web Dashboard + MCP | Management UI and agent access layer | DASH-01..05, MCP-01..05 | 5 |

## Phase Details

---

### Phase 1: Foundation

**Goal:** Project scaffold with TypeScript, SQLite database, category system, and core configuration. Everything else builds on this.

**Requirements:**
- [ ] **FOUND-01**: System stores all captured content in SQLite with structured schema
- [ ] **FOUND-02**: Category management system with 8 initial categories and attention levels
- [ ] **FOUND-03**: System configuration stored in database
- [ ] **FOUND-04**: Deduplication based on URL and content hash
- [ ] **PROC-04**: Uncategorized content routed to inbox/uncategorized fallback

**Success Criteria:**
1. TypeScript project compiles and runs with tsx
2. SQLite database creates tables on first run (content, sources, categories, links, sync_state, config)
3. All 8 initial categories seeded with attention levels
4. Inserting duplicate URL is rejected/merged
5. Tests pass for schema operations and dedup logic

**Technical Notes:**
- drizzle-orm for schema + migrations
- better-sqlite3 for SQLite connection
- zod for config validation
- Project structure: `src/` with connectors, pipeline, storage, shared directories

---

### Phase 2: Content Pipeline

**Goal:** Build the content normalization, categorization, and entity extraction pipeline that all connectors will feed into.

**Requirements:**
- [ ] **PROC-01**: Normalize all content to unified markdown with consistent frontmatter
- [ ] **PROC-02**: Auto-categorize using LLM classification with keyword matching fallback
- [ ] **PROC-03**: Extract entities (people, topics, concepts) and store as metadata
- [ ] **LEARN-01**: Concept explainers for technologies used in this phase
- [ ] **LEARN-02**: Key commands/operations cheat sheet

**Success Criteria:**
1. Normalizer converts raw content (tweet JSON, Reddit JSON, manual input) to unified Content type
2. Categorizer assigns correct category for 80%+ of test samples
3. Entity extractor identifies people and topics from sample content
4. Learning doc covers Node.js, TypeScript, and SQLite basics

**Technical Notes:**
- Unified Content type shared across all connectors
- LLM categorization via Gemini API (free tier) or OpenAI
- Test with manual content input before connecting to live APIs

---

### Phase 3: Twitter/X Integration

**Goal:** Full Twitter capture pipeline — multi-path bookmark ingestion, thread reconstruction, and visual capture.

**Requirements:**
- [ ] **TWTR-01**: Internal API polling via Playwright session
- [ ] **TWTR-02**: Discord DM capture (URL processing)
- [ ] **TWTR-03**: Discord channel drop capture with category
- [ ] **TWTR-04**: Browser extension import (JSON/CSV)
- [ ] **TWTR-05**: Tweet normalization (text, author, date, media)
- [ ] **TWTR-06**: Thread reconstruction via conversation_id
- [ ] **TWTR-07**: Related content association (quotes, retweets, linked articles)
- [ ] **TWTR-08**: CSS-accurate tweet screenshots

**Success Criteria:**
1. Internal API polling captures bookmarks and stores them through the pipeline
2. Submitting a tweet URL via test HTTP endpoint results in captured, categorized content
3. Thread tweets are grouped and ordered correctly
4. Tweet screenshot matches visual rendering on x.com
5. Auth health check detects expired session and alerts

**Technical Notes:**
- Playwright for internal API interception and screenshots
- TWTR-02 and TWTR-03 require BOT integration stub (HTTP endpoint) — full bot in Phase 7
- Session cookie management with expiry detection
- Thread depth limit to prevent runaway crawling

**Dependencies:** Phase 1 (storage), Phase 2 (pipeline)

---

### Phase 4: Obsidian Vault Sync

**Goal:** One-way sync from database to Obsidian vault, generating markdown compatible with existing vault structure.

**Requirements:**
- [ ] **VAULT-01**: Write content as markdown files, one per item
- [ ] **VAULT-02**: Directory structure matches knowledge categories
- [ ] **VAULT-03**: Frontmatter compatible with existing vault (Type, Area, Keyword, Date created, Source)
- [ ] **VAULT-04**: Create `[[wikilinks]]` for semantic back-references
- [ ] **VAULT-05**: One-way sync only (DB → vault)
- [ ] **VAULT-06**: Atomic file writes (temp + rename)

**Success Criteria:**
1. Content items appear as properly formatted markdown files in vault directory
2. Frontmatter matches existing Type/Area/Keyword/Date/Source format
3. Files are organized in category directories
4. Opening vault in Obsidian shows content with working tags and backlinks

**Technical Notes:**
- gray-matter for frontmatter generation
- Map Brainiac categories → vault Areas (career → area/career, etc.)
- Map content types → vault Types (tweet → type/article, podcast → type/podcast, etc.)
- File naming: slug from title, handle special characters

**Dependencies:** Phase 1 (storage), Phase 2 (pipeline content to sync)

---

### Phase 5: Semantic Linking

**Goal:** ChromaDB embeddings and confidence-scored auto-linking with per-category thresholds.

**Requirements:**
- [ ] **LINK-01**: Generate text embeddings and store in ChromaDB
- [ ] **LINK-02**: Find similar content above configurable threshold (default 0.85)
- [ ] **LINK-03**: Limit max auto-links per item (default: top 5)
- [ ] **LINK-04**: Create Obsidian backlinks for high-confidence connections
- [ ] **LINK-05**: Support per-category confidence thresholds
- [ ] **LINK-06**: Link content to extracted entities
- [ ] **LEARN-03**: Learning docs with YouTube-searchable topic descriptions
- [ ] **LEARN-04**: Learning docs structured for NotebookLM seeding

**Success Criteria:**
1. All existing content has embeddings in ChromaDB
2. New content automatically gets embedded and linked on ingest
3. Similar content pairs have bidirectional Obsidian wikilinks
4. Adjusting confidence threshold changes link count predictably
5. Learning docs cover ChromaDB and embedding concepts

**Technical Notes:**
- ChromaDB in persistent mode (not in-memory)
- Gemini text-embedding-004 (free tier) or OpenAI text-embedding-3-small
- Batch embedding on first run, incremental after
- Entity-based linking: if entity "Rick Rubin" appears in content and an "Rick Rubin" note exists, link them

**Dependencies:** Phase 1 (storage), Phase 2 (entity extraction), Phase 4 (vault links)

---

### Phase 6: Reddit + YouTube

**Goal:** Additional platform connectors using the established pipeline pattern.

**Requirements:**
- [ ] **RDDT-01**: Reddit saved posts via API (script-type OAuth)
- [ ] **RDDT-02**: Reddit post normalization
- [ ] **RDDT-03**: Reddit comment thread capture
- [ ] **YTUB-01**: YouTube playlist monitoring via Data API v3
- [ ] **YTUB-02**: Video transcript extraction
- [ ] **YTUB-03**: YouTube content normalization

**Success Criteria:**
1. Reddit saved posts appear as categorized content in DB and vault
2. Reddit comment threads are captured with proper structure
3. YouTube playlist additions trigger content capture with transcript
4. Multi-source dedup works (same URL from Twitter and Reddit = one content item)

**Technical Notes:**
- snoowrap for Reddit API client
- googleapis for YouTube playlist monitoring
- youtube-transcript for caption extraction
- Connector interface pattern from Phase 3 Twitter connector

**Dependencies:** Phase 1-2 (storage + pipeline), Phase 4 (vault sync)

---

### Phase 7: Discord Bot + Scheduling

**Goal:** Nanobot Discord bot deployment and automated polling service.

**Requirements:**
- [ ] **BOT-01**: Nanobot connects to configured Discord server
- [ ] **BOT-02**: DM URL capture with auto-categorization
- [ ] **BOT-03**: Channel drop capture with pre-assigned category
- [ ] **BOT-04**: Status command (last sync, recent captures, errors)
- [ ] **BOT-05**: Routes to Brainiac service via local HTTP API
- [ ] **SCHED-01**: Configurable polling schedule (default 30 min)
- [ ] **SCHED-02**: Polling failure handling with retry and logging
- [ ] **SCHED-03**: Sync state tracking per platform

**Success Criteria:**
1. Nanobot is online in Discord and responds to DMs
2. DM-ing a tweet URL to the bot results in captured, categorized content in vault
3. Dropping a URL in #health channel categorizes it as health
4. `!status` command shows last sync times per platform
5. Polling runs on schedule and recovers from failures

**Technical Notes:**
- Nanobot (Python) as thin Discord interface
- Brainiac service exposes HTTP API: POST /capture, GET /status, POST /poll
- node-cron or setInterval for scheduling in the Brainiac service
- Nanobot only needs discord.py + httpx for API calls

**Dependencies:** Phase 1-2 (storage + pipeline), Phase 3 (Twitter connector for DM endpoint)

---

### Phase 8: Web Dashboard + MCP

**Goal:** Management UI and unified knowledge access layer for AI agents.

**Requirements:**
- [ ] **DASH-01**: Recent ingestion activity view
- [ ] **DASH-02**: Content browser with category filtering and search
- [ ] **DASH-03**: Category management (add, rename, attention level, deactivate)
- [ ] **DASH-04**: Manual poll/sync trigger per platform
- [ ] **DASH-05**: System health view (last capture per path, errors, auth status)
- [ ] **MCP-01**: Search tool (semantic + keyword)
- [ ] **MCP-02**: Get content by ID tool
- [ ] **MCP-03**: List categories resource
- [ ] **MCP-04**: Recent captures resource
- [ ] **MCP-05**: Add content tool for external agents

**Success Criteria:**
1. Dashboard shows recent captures with source platform icons
2. User can browse by category and search content
3. User can change category attention level from dashboard
4. MCP search returns relevant content from Claude Code or Antigravity
5. MCP add_content tool successfully triggers capture pipeline

**Technical Notes:**
- Next.js 15 with server components
- API routes serve as backend for dashboard
- @modelcontextprotocol/sdk for MCP server
- MCP server can run as separate process or integrated with Brainiac service

**Dependencies:** Phase 1-5 (full pipeline and storage)

---

## Phase Ordering Rationale

```
Phase 1 (Foundation) ─┬─→ Phase 2 (Pipeline) ─┬─→ Phase 3 (Twitter) ──→ Phase 7 (Bot + Scheduling)
                       │                        ├─→ Phase 4 (Vault Sync)
                       │                        ├─→ Phase 6 (Reddit + YouTube)
                       │                        └─→ Phase 5 (Semantic Linking)
                       └───────────────────────────→ Phase 8 (Dashboard + MCP)
```

- **Foundation first** — everything depends on schema and project structure
- **Pipeline before connectors** — normalizer/categorizer needed before any platform integration
- **Twitter first** — most-used source, validates full end-to-end flow
- **Vault sync early** — user needs to see content in Obsidian to validate the system is working
- **Semantic linking after content** — embeddings need content volume to be meaningful
- **Reddit + YouTube in parallel** — same connector pattern, lower priority
- **Bot + scheduling together** — complement each other (bot triggers + automated polling)
- **Dashboard + MCP last** — needs stable data and schema

## Risk Register

| Risk | Mitigation | Phase |
|------|-----------|-------|
| X internal API changes | Multi-path capture provides fallback | Phase 3 |
| Session cookies expire silently | Auth health monitoring + alerting | Phase 3 |
| Reddit API approval delay | Apply immediately, start with Twitter | Phase 6 |
| Embedding cost at scale | Gemini free tier, batch + cache | Phase 5 |
| Over-linking spider web | High default threshold (0.85), max 5 links | Phase 5 |
| Vault file conflicts with Obsidian sync | Atomic writes (temp + rename) | Phase 4 |

---
*Roadmap created: 2026-03-07*
*8 phases | 48 requirements | 100% coverage*
