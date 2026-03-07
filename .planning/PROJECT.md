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
- [ ] Multi-path Twitter capture: internal API polling (primary), Discord DM/channel (explicit), extension import (backup)
- [ ] Discord bot (nanobot) as service front-door: handles DMs, channel drops, status commands
- [ ] DM-to-bot capture: DM a URL to the bot for auto-categorized capture from any device
- [ ] Learning documentation track: concept explainers and cheat sheets per phase, seedable to NotebookLM

### Out of Scope

<!-- Explicit boundaries. Includes reasoning to prevent re-adding. -->

- Browser extension — user prefers save-from-any-device workflows over browser-specific tools
- Mobile app — web-first, multi-device capture handled by platform bookmarks
- Real-time streaming ingestion — polling/scheduled sync is sufficient for personal use
- Full NotebookLM API automation — API surface is limited; manual curation to NotebookLM is acceptable for now
- Twitter official API ($100/mo) as requirement — multi-path capture avoids this dependency

## Context

### Architecture Overview

Two-service system with shared storage:

1. **Brainiac Service** (TypeScript/Node.js) — Core engine. Polls platform APIs, processes content through the intelligence pipeline, stores in SQLite + ChromaDB, syncs to Obsidian vault. Exposes local HTTP API for the bot and web frontend. Hosts MCP server.

2. **Nanobot** (Python, Discord bot) — Front door. Handles Discord DMs, channel URL drops, and status commands. Routes captured URLs to the Brainiac service via local API. Runs the scheduled polling triggers.

3. **Intelligence Layer** — Auto-categorizes content, extracts entities, builds semantic links with confidence scoring. Organizes into categories. Deduplicates across sources.

4. **Output/Access Layer** — Multiple surfaces for using knowledge:
   - **Obsidian vaults** — Knowledge graph, daily thinking surface, plugin ecosystem
   - **NotebookLM** — Generate podcasts, slideshows, infographics; context for agentic work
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

- **Nanobot** (Discord bot) — Python, minimal (~4k LOC). Serves as the front-door interface. Handles DMs (quick URL capture), channel drops (categorized capture), and status commands. Routes to Brainiac service.
- **Snipd** — Podcast highlight tool. No accessible API, but has an Obsidian plugin for syncing snips. Obsidian becomes the bridge.
- **NotebookLM** — Populated from multiple sources: Antigravity conversations, deep research, Obsidian files, local/Google Drive files. Used to generate output artifacts and as context for AI work.

### Existing Obsidian Vault Structure

Brainiac must integrate with the user's existing vault structure:
- **Sections:** 1. Polaris, 2. Logs, 3. Commonplace, 4. Outputs, 5. Utilities
- **Tagging:** Multi-dimensional — Type (original, article, book, video, podcast, quote, reference, other), Area (polaris, family, self, finances, craft, environment), Keyword (no limit)
- **Frontmatter format:** `Type:`, `Area:`, `Keyword:`, `Date created:`, `Source:` (with backlinks)
- **Daily notes:** `#type/daily` with SYSTEMS callout and timestamped Notes section

### Multi-Path Twitter Capture

| Path | Context | How It Works |
|------|---------|-------------|
| Internal API polling | Primary — mobile + desktop | Playwright session polls internal GraphQL bookmarks |
| Discord DM to bot | Mobile — quick uncategorized | DM a URL → bot auto-categorizes and processes |
| Discord channel drop | Mobile — explicit categorized | Drop URL in topic channel → bot routes with category |
| Browser extension export | Desktop — backup | Export bookmarks as JSON → service imports |
| Official API v2 | Optional fallback | $100/mo paid tier, most reliable |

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
| Nanobot (Python) as Discord bot framework | Minimal (~4k LOC), readable, hackable. Bot is thin front-door, not the engine. | Decided |
| Multi-path Twitter capture | Avoids $100/mo official API dependency. Internal API + Discord DM + extension as free paths. | Decided |
| Bot as front-door, service as engine | Bot handles Discord events → routes to TypeScript service via local API. Cleaner separation. | Decided |
| Learning docs track | User is novice in parts of stack. Concept explainers per phase, seedable to NotebookLM. | Decided |
| Align with existing vault structure | User has mature Obsidian vault with Polaris/Logs/Commonplace/Outputs/Utilities + multi-dimensional tags. | Decided |

---
*Last updated: 2026-03-07 after research phase and bot framework decision*
