# Brainiac

## What This Is

A personal knowledge pipeline that monitors your activity across platforms (Twitter, Reddit, YouTube, Snipd, Google Drive), auto-captures and categorizes saved/bookmarked content, builds a connected knowledge graph with semantic linking, and makes that knowledge usable through multiple surfaces — Obsidian for thinking, NotebookLM for generating artifacts, and an MCP server for agentic access.

## Core Value

Content I find and save across platforms is automatically captured, intelligently organized by category, and connected to related knowledge — so nothing gets lost and everything links back.

## Requirements

### Validated

<!-- Shipped and confirmed valuable. -->

(None yet — ship to validate)

### Active

<!-- Current scope. Building toward these. -->

- [ ] Monitor Twitter/X for bookmarked tweets, threads, and articles
- [ ] Monitor Reddit for saved/bookmarked posts and threads
- [ ] Monitor YouTube for videos added to designated playlists
- [ ] Ingest content from Snipd via Obsidian plugin sync
- [ ] Ingest files from Google Drive
- [ ] Auto-categorize incoming content into knowledge categories
- [ ] Store all content in a structured database backend
- [ ] Sync/export content to Obsidian vault with proper directory structure per category
- [ ] Semantic auto-linking: detect related content and create links/backlinks above a confidence threshold
- [ ] Entity extraction from incoming content (people, topics, concepts)
- [ ] Deduplicate content captured from multiple sources (e.g., bookmarked on Twitter AND dropped in Discord)
- [ ] Capture tweet/thread visual rendering (CSS-accurate screenshots + text)
- [ ] Associate related Twitter content (article + quote tweet of same article, retweet + original)
- [ ] Web frontend for managing, configuring, and monitoring the system
- [ ] Knowledge categories with attention levels (active-high, active-med, active-low, inactive)
- [ ] MCP server for bi-directional knowledge access by bots and AI agents
- [ ] Content placed for optional review before final organization (not a bottleneck)
- [ ] Curate content to NotebookLM notebooks (manual or scripted)

### Out of Scope

<!-- Explicit boundaries. Includes reasoning to prevent re-adding. -->

- Browser extension — user prefers save-from-any-device workflows over browser-specific tools
- Discord bot setup and deployment — separate phase, this project builds what the bot interfaces with
- Discord channel-ingestion-by-category skill — later phase, depends on bot
- Mobile app — web-first, multi-device capture handled by platform bookmarks
- Real-time streaming ingestion — polling/scheduled sync is sufficient for personal use
- Full NotebookLM API automation — API surface is limited; manual curation to NotebookLM is acceptable for now

## Context

### Architecture Overview

Three-layer system:

1. **Capture Layer** — Monitors platform APIs (Twitter, Reddit, YouTube) and local sources (Obsidian/Snipd sync, Google Drive) for new saved content. Pulls on schedule or event.

2. **Intelligence Layer** — Auto-categorizes content, extracts entities, builds semantic links with confidence scoring. Organizes into categories. Deduplicates across sources.

3. **Output/Access Layer** — Multiple surfaces for using knowledge:
   - **Obsidian vaults** — Knowledge graph, daily thinking surface, plugin ecosystem
   - **NotebookLM** — Generate podcasts, slideshows, infographics, slide decks; source for Gemini Gems; context for agentic work
   - **MCP server** — Unified bi-directional access for bots and AI tools
   - **Web frontend** — Management, configuration, monitoring dashboard

### Deployment

- Local Mac first, then VPS
- Obsidian vaults on local Mac, synced/backed up to cloud or VPS
- NotebookLM + Gemini + Google Workspace via Google One and AI Pro account
- Antigravity / Claude Code as IDE/CLI for building and maintaining

### Knowledge Categories (Initial)

| Category | Description |
|----------|-------------|
| career | Career development and professional growth |
| ai-agentic | AI agentic coding, tools, and workflows (active-high) |
| investing | Stock market, financial markets, investment strategies |
| ai-incomegen | AI-powered income generation strategies |
| philosophy | Philosophy, thinking frameworks, mental models |
| parenting | Parenting strategies and resources |
| neurodivergence | Neurodivergence resources, strategies, community |
| health | Health, fitness, wellness |

Categories are dynamic — new ones can be added, existing ones can be deactivated. Each has an attention level (high/med/low) that influences how actively new content is sought vs. passively captured.

### Related Systems

- **Discord bot** (future phase) — Agentic interface using openclaw/moltbolt or similar. Channels serve as topical ingestion points (drop a link in `#health` → routed to health knowledge base). The bot reads from and writes to the knowledge system.
- **Snipd** — Podcast highlight tool. No accessible API, but has an Obsidian plugin for syncing snips. Obsidian becomes the bridge.
- **NotebookLM** — Populated from multiple sources: Antigravity conversations, deep research, Obsidian files, local/Google Drive files. Used to generate output artifacts and as context for AI work.

### Semantic Auto-Linking Philosophy

- **Constellation, not spider web** — High-confidence, meaningful connections only
- **Confidence threshold** — Links created only above a tunable score
- **Directionality constraints** — Not exhaustive cross-linking; ontology-building, not indexing
- **Entity-based** — If a podcast note mentions an author and an author note exists, link them
- **Mind-map bridges** — Connect subject-area knowledge maps to related maps in other subject areas
- **Support research and scaled contextual thinking** — The graph should make you smarter, not just organized

## Constraints

- **Platform APIs**: Twitter/X API access requires authentication and may have rate limits or cost; Reddit API has similar constraints. YouTube Data API is free-tier but quota-limited.
- **Storage**: Local-first — database and Obsidian on local Mac initially. Must be portable to VPS later.
- **NotebookLM**: Limited API surface — curation to NotebookLM may remain manual or semi-automated via Google Drive bridge.
- **Single user**: Personal system, no multi-tenancy needed. Simplifies auth and data model.

## Key Decisions

<!-- Decisions that constrain future work. Add throughout project lifecycle. -->

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| MCP server as knowledge access layer | One interface for bot, Antigravity, Claude Code, future tools. Decouples storage from consumers. | — Pending |
| Database as structural backbone (not Obsidian) | More structurally sound for orchestration, config, and as backend for web frontend. Obsidian is a view/surface, not the source of truth. | — Pending |
| Obsidian as knowledge graph surface | Rich plugin ecosystem, daily thinking tool, Snipd ingestion bridge. Community workflows. | — Pending |
| Local-first, VPS later | Start simple, deploy when stable. Avoids infrastructure complexity during development. | — Pending |
| Confidence-scored auto-linking | Prevents noise from exhaustive cross-linking. Keeps knowledge graph useful. | — Pending |
| Monitored YouTube playlists (not likes) | User likes videos that shouldn't be in knowledge DB. Playlists provide intentional curation. | — Pending |

---
*Last updated: 2026-03-07 after initialization*
