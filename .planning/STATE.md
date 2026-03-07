# Project State: Brainiac

**Current Phase:** Phase 1 — Foundation
**Phase Status:** Not Started
**Last Updated:** 2026-03-07

## Reference

- **Core Value:** Content I find and save across platforms is automatically captured, intelligently organized by category, and connected to related knowledge — so nothing gets lost and everything links back.
- **Architecture:** Two-service system — Brainiac (TypeScript) as core engine + Nanobot (Python) as Discord front-door
- **Storage:** SQLite (structured) + ChromaDB (vectors) + Obsidian vault (derived)

## Current Phase: Foundation

**Goal:** Project scaffold with TypeScript, SQLite database, category system, and core configuration.

**Requirements:**
- [ ] FOUND-01: SQLite schema
- [ ] FOUND-02: Category system
- [ ] FOUND-03: Configuration
- [ ] FOUND-04: Deduplication
- [ ] PROC-04: Uncategorized fallback

**Blockers:** None

## Phase History

| Phase | Status | Date |
|-------|--------|------|
| Phase 1: Foundation | Not Started | — |
| Phase 2: Content Pipeline | Not Started | — |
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

---
*State initialized: 2026-03-07*
