# Feature Research

**Domain:** Personal Knowledge Pipeline / Highlight Aggregator
**Researched:** 2026-03-07
**Confidence:** HIGH

## Feature Landscape

### Table Stakes (Users Expect These)

| Feature | Why Expected | Complexity | Notes |
|---------|--------------|------------|-------|
| Multi-platform bookmark sync | Core value prop — capture from everywhere | HIGH | Twitter, Reddit, YouTube minimum. Each API is different auth/format. |
| Content normalization | Raw API responses must become readable notes | MEDIUM | Convert tweets, threads, Reddit posts, transcripts to unified markdown format |
| Category-based organization | Users need structure, not a firehose | LOW | Map content to knowledge categories. YAML frontmatter tags. |
| Obsidian vault sync | Primary knowledge surface | MEDIUM | Write markdown files to vault directories per category. Handle updates/dedup. |
| Deduplication | Same content from multiple sources = one entry | MEDIUM | URL-based + content hash dedup. Merge metadata from multiple captures. |
| Full-text search | Find content you saved | LOW | SQLite FTS5 index on content and metadata. |
| Web dashboard | See what's captured, system status | MEDIUM | Monitor ingestion, browse content, manage categories. |
| Scheduled polling | Automatic capture without manual intervention | LOW | Cron-based checks for new bookmarks/saves across platforms. |

### Differentiators (Competitive Advantage)

| Feature | Value Proposition | Complexity | Notes |
|---------|-------------------|------------|-------|
| Semantic auto-linking | Constellation knowledge graph — connect related content by meaning | HIGH | Embed content → vector similarity → link above confidence threshold. Core differentiator. |
| Entity extraction | Identify people, topics, concepts across content | MEDIUM | Use LLM to extract named entities. Build entity index for cross-reference. |
| Confidence-scored connections | Not exhaustive links — curated, meaningful ones | MEDIUM | Tunable threshold. User can adjust sensitivity per category. |
| Tweet visual capture | CSS-accurate screenshot + text extraction | MEDIUM | Puppeteer rendering. Captures threads, quote tweets, embedded media. |
| MCP knowledge access | AI agents can query and write to knowledge base | MEDIUM | Unified interface for bot, Antigravity, Claude Code. Bi-directional. |
| Category attention levels | Active-high/med/low/inactive per category | LOW | Affects polling frequency, surfacing priority, notification volume. |
| Twitter thread/quote-tweet association | Link related Twitter content automatically | MEDIUM | Tweet → article, quote tweet → original, retweet → source. |
| NotebookLM curation pipeline | Prepare and push content to NotebookLM | MEDIUM | Export filtered content as Google Drive docs for NotebookLM import. |

### Anti-Features (Commonly Requested, Often Problematic)

| Feature | Why Requested | Why Problematic | Alternative |
|---------|---------------|-----------------|-------------|
| Real-time streaming ingestion | "I want it instantly" | Complex webhooks, API costs, rate limits. Polling every 15-30 min is sufficient for personal use. | Scheduled polling with configurable intervals |
| Exhaustive cross-linking | "Link everything to everything" | Creates noise, unusable knowledge graph. Defeats the purpose. | Confidence-threshold linking with review |
| Browser extension capture | "Save from any page" | Platform-specific, maintenance burden, limited mobile support | Platform-native bookmarks + Discord bot for manual capture |
| AI auto-summarization of all content | "Summarize everything" | Token costs add up fast, summaries lose nuance | On-demand summarization via MCP tool, not automatic |
| Multi-user support | "My family/team wants it" | Massive complexity increase for auth, permissions, data isolation | Single-user by design. Fork for others. |

## Feature Dependencies

```
[Platform API Connectors]
    └──requires──> [Content Normalization]
                       └──requires──> [Database Schema]
                                          └──requires──> [Category System]

[Semantic Auto-linking]
    └──requires──> [Embedding Generation]
                       └──requires──> [Vector Database]
                       └──requires──> [Content in Database]

[Obsidian Vault Sync]
    └──requires──> [Content Normalization]
    └──requires──> [Category System]
    └──enhances──> [Semantic Auto-linking] (backlinks in markdown)

[MCP Server]
    └──requires──> [Database Schema]
    └──requires──> [Category System]
    └──enhances──> [Discord Bot] (future phase)

[Web Dashboard]
    └──requires──> [Database Schema]
    └──enhances──> [Category Management]

[Tweet Visual Capture]
    └──requires──> [Twitter API Connector]
    └──conflicts──> [Headless environments without browser] (needs Puppeteer)
```

### Dependency Notes

- **Semantic linking requires embeddings + vector DB:** Must have content stored AND embedded before linking works
- **Obsidian sync requires normalization:** Raw API data must become clean markdown before vault write
- **MCP server requires stable schema:** Database schema must be settled before MCP exposes it
- **Tweet visual capture requires Puppeteer:** Adds large dependency, can be deferred to later phase

## MVP Definition

### Launch With (v1)

- [ ] Twitter bookmark ingestion (tweets, threads, articles) — core capture path
- [ ] Reddit saved post ingestion — second most-used platform
- [ ] Content normalization to markdown — usable output format
- [ ] Category system with 8 initial categories — organizational backbone
- [ ] SQLite database with structured schema — source of truth
- [ ] Obsidian vault sync (write markdown to category directories) — primary reading surface
- [ ] Scheduled polling service — automated capture
- [ ] Basic web dashboard (status, browse, manual trigger) — visibility into system

### Add After Validation (v1.x)

- [ ] Semantic auto-linking with ChromaDB — once content volume makes linking valuable
- [ ] Entity extraction — once linking foundation exists
- [ ] YouTube playlist monitoring + transcript capture — third platform
- [ ] Tweet visual capture — enhancement to Twitter ingestion
- [ ] MCP server — once database schema is stable

### Future Consideration (v2+)

- [ ] Discord bot integration — separate deployment, depends on MCP
- [ ] NotebookLM curation pipeline — once knowledge base is populated
- [ ] Google Drive ingestion — lower priority source
- [ ] Snipd/podcast integration — Obsidian plugin bridges this already
- [ ] Attention-level-based polling frequency — optimization

## Feature Prioritization Matrix

| Feature | User Value | Implementation Cost | Priority |
|---------|------------|---------------------|----------|
| Twitter bookmark sync | HIGH | HIGH | P1 |
| Reddit saved sync | HIGH | MEDIUM | P1 |
| Content normalization | HIGH | MEDIUM | P1 |
| Category system | HIGH | LOW | P1 |
| Database schema | HIGH | MEDIUM | P1 |
| Obsidian vault sync | HIGH | MEDIUM | P1 |
| Polling service | HIGH | LOW | P1 |
| Web dashboard (basic) | MEDIUM | MEDIUM | P1 |
| Semantic auto-linking | HIGH | HIGH | P2 |
| Entity extraction | MEDIUM | MEDIUM | P2 |
| YouTube transcripts | MEDIUM | MEDIUM | P2 |
| Tweet visual capture | MEDIUM | MEDIUM | P2 |
| MCP server | HIGH | MEDIUM | P2 |
| Discord bot interface | HIGH | HIGH | P3 |
| NotebookLM pipeline | MEDIUM | MEDIUM | P3 |
| Google Drive ingestion | LOW | MEDIUM | P3 |

## Competitor Feature Analysis

| Feature | Readwise | Omnivore (defunct) | Matter | Brainiac (our approach) |
|---------|----------|-------|--------|-------------------------|
| Multi-platform capture | ✓ (many integrations) | ✓ (browser/mobile) | ✓ (iOS focus) | ✓ (API-based, bookmark-driven) |
| Highlight management | ✓ (core feature) | ✓ | ✓ | Via Obsidian + database |
| Spaced repetition | ✓ (daily review) | ✗ | ✗ | Out of scope (v2+) |
| AI features | ✓ (Ghostreader) | ✗ | Limited | Semantic linking, entity extraction, MCP |
| Export to Obsidian | ✓ (official plugin) | ✓ | ✓ | Native — Obsidian IS the surface |
| Self-hosted | ✗ | ✓ (was) | ✗ | ✓ (local-first) |
| Knowledge graph | ✗ | ✗ | ✗ | ✓ (core differentiator) |
| API/MCP access | Limited | ✗ | ✗ | ✓ (MCP for agentic access) |

## Sources

- Readwise feature analysis (readwise.io)
- Screvi, Loxie, Matter — competitor comparison
- ChromaDB, Qdrant, Pinecone documentation — vector DB comparison
- Twitter API v2 bookmarks endpoint documentation
- Reddit API /user/{username}/saved documentation

---
*Feature research for: Personal Knowledge Pipeline*
*Researched: 2026-03-07*
