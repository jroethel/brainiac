# Requirements: Brainiac

**Defined:** 2026-03-07
**Core Value:** Content I find and save across platforms is automatically captured, intelligently organized by category, and connected to related knowledge — so nothing gets lost and everything links back.

## v1 Requirements

Requirements for initial release. Each maps to roadmap phases.

### Foundation & Storage

- [ ] **FOUND-01**: System stores all captured content in SQLite with structured schema (content, sources, categories, links, sync state)
- [ ] **FOUND-02**: System provides a category management system with 8 initial categories and attention levels (active-high, active-med, active-low, inactive)
- [ ] **FOUND-03**: System configuration is stored in database (polling intervals, thresholds, API credentials reference)
- [ ] **FOUND-04**: System deduplicates content captured from multiple sources based on URL and content hash

### Twitter/X Capture

- [ ] **TWTR-01**: System captures bookmarked tweets via internal API polling using Playwright session with user's X cookies
- [ ] **TWTR-02**: System captures tweet URLs received via Discord DM to nanobot
- [ ] **TWTR-03**: System captures tweet URLs dropped in Discord topic channels with category pre-assignment
- [ ] **TWTR-04**: System imports bookmarks exported from browser extension (JSON/CSV)
- [ ] **TWTR-05**: System normalizes tweets to unified content format with full text, author, date, media URLs
- [ ] **TWTR-06**: System detects and reconstructs tweet threads using conversation_id
- [ ] **TWTR-07**: System associates related Twitter content (quote tweets, retweets, articles linked from tweets)
- [ ] **TWTR-08**: System captures CSS-accurate visual rendering of tweets/threads as screenshots

### Reddit Capture

- [ ] **RDDT-01**: System captures saved/bookmarked Reddit posts via Reddit API (script-type OAuth)
- [ ] **RDDT-02**: System normalizes Reddit posts to unified content format (title, body, subreddit, author, date, media)
- [ ] **RDDT-03**: System captures Reddit comment threads for saved posts

### YouTube Capture

- [ ] **YTUB-01**: System monitors user-designated YouTube playlists for new videos via YouTube Data API v3
- [ ] **YTUB-02**: System extracts video transcripts using youtube-transcript library
- [ ] **YTUB-03**: System normalizes YouTube content (title, channel, transcript, description, date)

### Content Processing

- [ ] **PROC-01**: System normalizes all captured content to a unified markdown format with consistent frontmatter
- [ ] **PROC-02**: System auto-categorizes incoming content into knowledge categories using LLM classification with fallback to keyword matching
- [ ] **PROC-03**: System extracts entities from content (people, topics, concepts) and stores them as metadata
- [ ] **PROC-04**: Uncategorized content is routed to an inbox/uncategorized fallback category

### Obsidian Vault Sync

- [ ] **VAULT-01**: System writes content as markdown files to Obsidian vault directory, one file per content item
- [ ] **VAULT-02**: System organizes vault files in directory structure matching knowledge categories
- [ ] **VAULT-03**: System generates frontmatter compatible with existing vault tagging system (Type, Area, Keyword, Date created, Source)
- [ ] **VAULT-04**: System creates `[[wikilinks]]` in content for semantic back-references
- [ ] **VAULT-05**: Vault sync is one-way only (DB → vault); vault is a derived view, not source of truth
- [ ] **VAULT-06**: System uses atomic file writes (temp file + rename) to avoid partial reads by Obsidian

### Semantic Linking

- [ ] **LINK-01**: System generates text embeddings for all content and stores in ChromaDB
- [ ] **LINK-02**: System finds semantically similar content above a configurable confidence threshold (default 0.85)
- [ ] **LINK-03**: System limits max auto-generated links per content item (default: top 5)
- [ ] **LINK-04**: System creates Obsidian backlinks for high-confidence semantic connections
- [ ] **LINK-05**: System supports per-category confidence thresholds
- [ ] **LINK-06**: System links content to extracted entities (e.g., podcast note mentioning an author → author note)

### Discord Bot (Nanobot)

- [ ] **BOT-01**: Nanobot runs as a Discord bot and connects to a configured Discord server
- [ ] **BOT-02**: User can DM the bot a URL to trigger content capture and auto-categorization
- [ ] **BOT-03**: User can drop a URL in a topic channel (e.g., #health) to capture with pre-assigned category
- [ ] **BOT-04**: Bot provides status command showing last sync times, recent captures, and errors
- [ ] **BOT-05**: Bot routes captured URLs to Brainiac service via local HTTP API

### Web Dashboard

- [ ] **DASH-01**: Web frontend shows recent ingestion activity (what was captured, when, from where)
- [ ] **DASH-02**: Web frontend shows content by category with browse and search
- [ ] **DASH-03**: Web frontend allows managing categories (add, rename, change attention level, deactivate)
- [ ] **DASH-04**: Web frontend allows manually triggering a poll/sync for any platform
- [ ] **DASH-05**: Web frontend shows system health (last successful capture per path, errors, auth status)

### MCP Server

- [ ] **MCP-01**: MCP server exposes search tool (semantic + keyword) across all content
- [ ] **MCP-02**: MCP server exposes get_content tool to retrieve specific content by ID
- [ ] **MCP-03**: MCP server exposes list_categories resource with attention levels
- [ ] **MCP-04**: MCP server exposes recent_captures resource
- [ ] **MCP-05**: MCP server exposes add_content tool for external agents to submit URLs

### Scheduling & Automation

- [ ] **SCHED-01**: System polls each platform on a configurable schedule (default: every 30 minutes)
- [ ] **SCHED-02**: System handles polling failures gracefully with retry logic and error logging
- [ ] **SCHED-03**: System tracks sync state per platform (last successful sync timestamp, cursor/pagination token)

### Learning Documentation

- [ ] **LEARN-01**: Each phase includes concept explainers for technologies used (Obsidian, Node.js, SQLite, ChromaDB, etc.)
- [ ] **LEARN-02**: Each phase includes key commands/operations cheat sheet
- [ ] **LEARN-03**: Learning docs include YouTube-searchable topic descriptions for deep-research seeding
- [ ] **LEARN-04**: Learning docs are structured to seed a NotebookLM notebook

## v2 Requirements

Deferred to future release. Tracked but not in current roadmap.

### Extended Capture

- **GCAP-01**: System ingests files from Google Drive (docs, PDFs)
- **SNIP-01**: System ingests Snipd highlights via Obsidian plugin sync (file watcher)

### NotebookLM Integration

- **NBLM-01**: System curates content to NotebookLM notebooks (manual or scripted via Google Drive bridge)
- **NBLM-02**: System generates study guides from categorized content for NotebookLM

### Advanced Linking

- **ALINK-01**: System supports knowledge MOCs (Maps of Content) as attention management tools
- **ALINK-02**: System visualizes knowledge graph connections in web dashboard

### Discord Enhancements

- **DBOT-01**: Bot supports the Discord swarm pipeline (#tldr → #apply-this → #signals → #scoring → #morning-reads / #night-reads / #archive)
- **DBOT-02**: Bot supports voice channel interaction

## Out of Scope

Explicitly excluded. Documented to prevent scope creep.

| Feature | Reason |
|---------|--------|
| Browser extension | User prefers save-from-any-device workflows over browser-specific tools |
| Mobile app | Web-first; multi-device capture handled by platform bookmarks + Discord DM |
| Real-time streaming ingestion | Polling/scheduled sync is sufficient for personal use |
| Full NotebookLM API automation | API surface is limited; manual curation acceptable for now |
| Twitter official API as hard requirement | Multi-path capture avoids $100/mo dependency |
| Bidirectional Obsidian sync | DB is source of truth; vault is derived view only |
| Multi-user support | Personal system, single user, no auth needed |
| LLM/agent in core pipeline | Bot and service are code-driven; LLM used only for optional enrichment (categorization, summarization) |

## Traceability

Which phases cover which requirements. Updated during roadmap creation.

| Requirement | Phase | Status |
|-------------|-------|--------|
| FOUND-01 | Phase 1 | Pending |
| FOUND-02 | Phase 1 | Pending |
| FOUND-03 | Phase 1 | Pending |
| FOUND-04 | Phase 1 | Pending |
| PROC-04 | Phase 1 | Pending |
| PROC-01 | Phase 2 | Pending |
| PROC-02 | Phase 2 | Pending |
| PROC-03 | Phase 2 | Pending |
| LEARN-01 | Phase 2 | Pending |
| LEARN-02 | Phase 2 | Pending |
| TWTR-01 | Phase 3 | Pending |
| TWTR-02 | Phase 3 | Pending |
| TWTR-03 | Phase 3 | Pending |
| TWTR-04 | Phase 3 | Pending |
| TWTR-05 | Phase 3 | Pending |
| TWTR-06 | Phase 3 | Pending |
| TWTR-07 | Phase 3 | Pending |
| TWTR-08 | Phase 3 | Pending |
| VAULT-01 | Phase 4 | Pending |
| VAULT-02 | Phase 4 | Pending |
| VAULT-03 | Phase 4 | Pending |
| VAULT-04 | Phase 4 | Pending |
| VAULT-05 | Phase 4 | Pending |
| VAULT-06 | Phase 4 | Pending |
| LINK-01 | Phase 5 | Pending |
| LINK-02 | Phase 5 | Pending |
| LINK-03 | Phase 5 | Pending |
| LINK-04 | Phase 5 | Pending |
| LINK-05 | Phase 5 | Pending |
| LINK-06 | Phase 5 | Pending |
| LEARN-03 | Phase 5 | Pending |
| LEARN-04 | Phase 5 | Pending |
| RDDT-01 | Phase 6 | Pending |
| RDDT-02 | Phase 6 | Pending |
| RDDT-03 | Phase 6 | Pending |
| YTUB-01 | Phase 6 | Pending |
| YTUB-02 | Phase 6 | Pending |
| YTUB-03 | Phase 6 | Pending |
| BOT-01 | Phase 7 | Pending |
| BOT-02 | Phase 7 | Pending |
| BOT-03 | Phase 7 | Pending |
| BOT-04 | Phase 7 | Pending |
| BOT-05 | Phase 7 | Pending |
| SCHED-01 | Phase 7 | Pending |
| SCHED-02 | Phase 7 | Pending |
| SCHED-03 | Phase 7 | Pending |
| DASH-01 | Phase 8 | Pending |
| DASH-02 | Phase 8 | Pending |
| DASH-03 | Phase 8 | Pending |
| DASH-04 | Phase 8 | Pending |
| DASH-05 | Phase 8 | Pending |
| MCP-01 | Phase 8 | Pending |
| MCP-02 | Phase 8 | Pending |
| MCP-03 | Phase 8 | Pending |
| MCP-04 | Phase 8 | Pending |
| MCP-05 | Phase 8 | Pending |

**Coverage:**
- v1 requirements: 48 total
- Mapped to phases: 48
- Unmapped: 0 ✓

---
*Requirements defined: 2026-03-07*
*Last updated: 2026-03-07 after research and bot framework decision*
