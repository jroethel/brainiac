# Project State: Brainiac

**Current Phase:** Phase 3 — Twitter/X Integration
**Phase Status:** Not Started
**Last Updated:** 2026-03-07

## Reference

- **Core Value:** Content I find and save across platforms is automatically captured, intelligently organized by category, and connected to related knowledge — so nothing gets lost and everything links back.
- **Architecture:** Two-service system — Brainiac (TypeScript) as core engine + Nanobot (Python) as Discord front-door
- **Storage:** SQLite (structured) + ChromaDB (vectors) + Obsidian vault (derived)

## Current Phase: Twitter/X Integration

**Goal:** First real connector — capture Twitter bookmarks and feed them through the content pipeline.

**Requirements:**
- [ ] TWTR-01: Twitter API authentication
- [ ] TWTR-02: Bookmark polling
- [ ] TWTR-03: Tweet normalization (threads, quotes, media)
- [ ] TWTR-04: Tweet visual capture
- [ ] TWTR-05: Thread/article association

**Blockers:** None

## Phase History

| Phase | Status | Date |
|-------|--------|------|
| Phase 1: Foundation | ✅ Complete | 2026-03-07 |
| Phase 2: Content Pipeline | ✅ Complete | 2026-03-07 |
| Phase 3: Twitter/X Integration | Not Started | — |
| Phase 4: Obsidian Vault Sync | Not Started | — |
| Phase 5: Semantic Linking | Not Started | — |
| Phase 6: Reddit + YouTube | Not Started | — |
| Phase 7: Discord Bot + Scheduling | Not Started | — |
| Phase 8: Web Dashboard + MCP | Not Started | — |

## Key Decisions Log

| Date | Decision | Context |
|------|----------|---------|
| 2026-03-07 | Nanobot (Python) as Discord bot | Minimal, readable, hackable. Bot is thin front-door. |
| 2026-03-07 | Multi-path Twitter capture | Avoids $100/mo API. Internal API + DM + extension. |
| 2026-03-07 | Bot as front-door, service as engine | Cleaner separation than bot-as-service monolith. |
| 2026-03-07 | Align with existing vault structure | User has mature Obsidian vault. Don't reinvent. |
| 2026-03-07 | Learning docs track | User is novice in parts of stack. Build docs per phase. |
| 2026-03-07 | ULID for IDs | Time-sortable, collision-free, no DB sequence needed. |
| 2026-03-07 | drizzle-kit push for dev migrations | Simple push-based schema management during development. |
| 2026-03-07 | Category model: active + attention(1-3) | Active boolean + attention scale (background/aware/focus). |
| 2026-03-07 | Entity storage: separate tables | entities + content_entities junction for query power. |
| 2026-03-07 | LLM via z.ai (glm-4.5-air) | Anthropic SDK-compatible proxy. Configurable per-model. |
| 2026-03-07 | Image fetch: <2MB or auth-required | Fetch small/auth images now; link large public ones. |

## Feature Backlog

Ideas captured during development — not scoped to a phase yet.

| # | Feature | Notes |
|---|---------|-------|
| B-01 | **Historical bookmark backfill** | Configure a full fetch of older bookmarks going back in time, not just incremental polling. |
| B-02 | **Staging area / review dashboard** | See what came in, how it was categorized, where stored. Easy override of category/entities. System learns from corrections over time. |

---
*State initialized: 2026-03-07*
