# Pitfalls Research

**Domain:** Personal Knowledge Pipeline / Highlight Aggregator
**Researched:** 2026-03-07
**Confidence:** HIGH

## Critical Pitfalls

### Pitfall 1: Twitter Capture Path Fragility

**What goes wrong:**
Developer builds only one Twitter capture path (official API or internal API). When it breaks — API pricing change, session cookie expiry, internal API endpoint change — capture stops entirely.

**Why it happens:**
Each individual Twitter capture method has reliability risks. Official API costs $100/mo. Internal GraphQL API changes without notice. Session cookies expire. Browser extensions are desktop-only.

**How to avoid:**
Implement multi-path capture from the start. Internal API polling as primary (free, covers mobile bookmarks). Discord share as explicit/categorized path. Extension export as desktop backup. Official API as optional paid fallback. Deduplication across paths prevents double-capture.

**Warning signs:**
Relying on a single capture method. No fallback when primary path fails.

**Phase to address:**
Phase 1 — Platform setup and authentication

---

### Pitfall 2: Reddit API Application Approval Delay

**What goes wrong:**
As of November 2025, Reddit requires pre-approval for new API applications. The approval process takes 2-4 weeks, blocking development.

**Why it happens:**
Reddit's post-2023 API monetization changes. New applications need explicit approval even for personal "script" type apps.

**How to avoid:**
Apply for Reddit API credentials immediately at project start. Use existing credentials if available. The "script" type (personal use, single user) is most likely to be approved quickly.

**Warning signs:**
"Application pending review" status lasting more than a week.

**Phase to address:**
Phase 1 — Apply during project setup, don't wait until Reddit integration phase.

---

### Pitfall 3: Obsidian Vault as Source of Truth

**What goes wrong:**
Developer treats Obsidian vault as the primary data store, then tries to sync changes back to the database. User renames files, moves them between folders, edits content — all create sync conflicts.

**Why it happens:**
Obsidian feels like the "real" knowledge base because that's where you read and think. Natural to want bidirectional sync.

**How to avoid:**
Database is source of truth, period. Obsidian vault is a derived output. One-way sync: DB → vault. If user wants to annotate in Obsidian, those annotations live in Obsidian only (in frontmatter or inline), not synced back.

**Warning signs:**
Designing a "sync from Obsidian" feature. Building file-watcher for vault changes to push back to DB.

**Phase to address:**
Phase 1 — Establish this pattern from day one.

---

### Pitfall 4: Embedding Cost Spiral

**What goes wrong:**
Every piece of content gets embedded on ingest. As bookmarks accumulate (especially Reddit threads, long articles, YouTube transcripts), embedding API costs grow linearly.

**Why it happens:**
Transcripts and articles can be 5,000-50,000 tokens each. At OpenAI's $0.02/1M tokens it seems cheap, but 1,000 items × 10K tokens = 10M tokens = $0.20. Scales to dollars at volume.

**How to avoid:**
1. Chunk content intelligently — embed summaries or key sections, not entire transcripts.
2. Use Gemini's free embedding API (text-embedding-004) for the free tier.
3. Cache embeddings — never re-embed unchanged content.
4. Batch embedding calls — don't embed one-at-a-time.

**Warning signs:**
API bills climbing. Embedding step becoming the slowest part of pipeline.

**Phase to address:**
Phase for semantic linking — implement caching and batching from the start.

---

### Pitfall 5: Over-Linking Creates an Unusable Knowledge Graph

**What goes wrong:**
Confidence threshold set too low, every note links to dozens of other notes. Knowledge graph becomes a spider web where nothing is discoverable.

**Why it happens:**
Semantic similarity often returns many "somewhat related" results. Without careful threshold tuning, the system creates connections that are technically correct but practically useless.

**How to avoid:**
1. Start with a high confidence threshold (0.85+) and tune down.
2. Limit max links per content item (e.g., top 5).
3. Show link confidence scores so user can adjust.
4. Different thresholds per category (tighter for broad categories like "ai-agentic").

**Warning signs:**
Every new item creates 20+ links. User ignores suggested links because they're not useful.

**Phase to address:**
Semantic linking phase — build tuning UI from the start.

---

### Pitfall 6: Session Cookie Expiry (Internal API Path)

**What goes wrong:**
Internal API capture via Playwright stops working because X session cookies have expired. Service silently returns empty results — no new bookmarks captured for days.

**Why it happens:**
X rotates session tokens periodically. Cookies extracted from your browser have a limited lifetime. The service doesn't alert you when auth fails.

**How to avoid:**
1. Detect auth failures (empty responses, 401 returns) and alert immediately.
2. Build a simple re-auth flow: open X login page in Playwright, use stored credentials.
3. Have fallback capture paths (Discord share, extension export) that work independently.
4. Dashboard shows "last successful capture" timestamp per path — stale = broken.

**Warning signs:**
No new Twitter content captured for 24+ hours despite active bookmarking.

**Phase to address:**
Twitter connector phase — build auth health monitoring from the start.

---

### Pitfall 7: Thread/Article Association Complexity

**What goes wrong:**
Developer underestimates the complexity of associating Twitter content — quote tweets, retweets, threads, articles linked in tweets. The Twitter API returns flat data, not relationship graphs.

**Why it happens:**
A tweet can reference an article, be quoted by another tweet, be part of a thread, and be retweeted. Reconstructing these relationships requires multiple API calls and careful data modeling.

**How to avoid:**
1. Model a "content group" concept — items that belong together.
2. Use Twitter's conversation_id for threads.
3. Track referenced_tweets for quote tweets and retweets.
4. Don't try to be perfect — capture what's available, link what's obvious.

**Warning signs:**
Spending more than a week on Twitter relationship modeling.

**Phase to address:**
Twitter connector phase — basic association first, enhance later.

## Technical Debt Patterns

| Shortcut | Immediate Benefit | Long-term Cost | When Acceptable |
|---------|-------------------|----------------|-----------------|
| Polling instead of webhooks | Simple implementation, no server exposure | Slight delay in capture (15-30 min) | Always — platforms don't offer bookmark webhooks |
| SQLite instead of PostgreSQL | Zero config, portable, local-first | Write concurrency limits | Until multi-user or VPS with heavy load |
| Storing full content in SQLite | Simple queries, no external storage | Database size grows with content | Until database exceeds ~1GB |
| Hard-coded category list | Fast initial setup | Manual code change to add categories | Only for v1. Move to config/DB-driven quickly. |

## Integration Gotchas

| Integration | Common Mistake | Correct Approach |
|-------------|----------------|------------------|
| Twitter OAuth 2.0 PKCE | Using OAuth 1.0a (forbidden for bookmarks) | Must use OAuth 2.0 with PKCE flow. Store refresh tokens securely. |
| Reddit "script" app | Using "web app" type for personal use | "Script" type allows password grant — simpler for single-user |
| YouTube transcript | Using Captions API (requires video owner auth) | Use youtube-transcript library — scrapes auto-captions without auth |
| ChromaDB | Running in-memory mode (data lost on restart) | Configure persistent storage directory from day one |
| Obsidian file writes | Writing while Obsidian is syncing | Use atomic write (write to temp file, rename) to avoid partial reads |

## Performance Traps

| Trap | Symptoms | Prevention | When It Breaks |
|------|----------|------------|----------------|
| Embedding on every poll | Polling takes 30+ seconds | Embed asynchronously, queue new items | >50 new items per poll cycle |
| ChromaDB full-collection search | Link queries slow at scale | Filter by category metadata, limit results | >10k embeddings |
| Puppeteer tweet capture | Memory spike, slow polling | Run Puppeteer captures in separate process, queue | >20 captures per poll |
| Large markdown files from transcripts | Obsidian sluggish opening large files | Truncate transcripts, link to full in DB | Files >100KB |

## Security Mistakes

| Mistake | Risk | Prevention |
|---------|------|------------|
| API keys in code/config files committed to git | Token theft, unauthorized API usage | Use .env files, add to .gitignore, use dotenv |
| OAuth tokens stored in plain SQLite | Token exposure if database is accessed | Encrypt token column or use OS keychain |
| Puppeteer with unrestricted navigation | Malicious URLs in bookmarks could exploit browser | Sandbox Puppeteer, timeout navigation, validate URLs |

## UX Pitfalls

| Pitfall | User Impact | Better Approach |
|---------|-------------|-----------------|
| No visibility into what's been captured | User doesn't trust the system | Web dashboard showing recent ingestions, status, errors |
| Requiring approval for every item | Knowledge management becomes a chore | Default to auto-organize, surface review queue optionally |
| Category assignment errors visible | User loses confidence in auto-categorization | Show confidence score, allow easy re-categorization |

## "Looks Done But Isn't" Checklist

- [ ] **Twitter auth:** OAuth tokens need refresh — verify token refresh flow works, not just initial auth
- [ ] **Reddit saved posts:** API returns max ~1000 items — verify pagination handles this limit
- [ ] **Obsidian vault sync:** Verify special characters in titles don't break filenames
- [ ] **Deduplication:** Verify same URL from Twitter AND Reddit creates one content item, two source records
- [ ] **ChromaDB persistence:** Verify data survives process restart
- [ ] **Category system:** Verify uncategorized content has a fallback path (inbox/uncategorized)

## Recovery Strategies

| Pitfall | Recovery Cost | Recovery Steps |
|---------|---------------|----------------|
| Wrong source of truth (Obsidian) | HIGH | Rebuild DB from vault files. Restructure sync direction. Potentially lossy. |
| Embedding cost spiral | LOW | Switch to free embedding API (Gemini). Re-embed existing content in batch. |
| Over-linking | LOW | Raise confidence threshold. Bulk-delete low-confidence links. |
| Twitter API access lost | MEDIUM | Switch to export-based approach (Twitter data export + parsing). |

## Pitfall-to-Phase Mapping

| Pitfall | Prevention Phase | Verification |
|---------|-----------------|--------------|
| Twitter capture fragility | Phase 1 (setup) | Verify at least 2 capture paths work independently |
| Reddit approval delay | Phase 1 (setup) | Apply immediately, verify credentials work |
| Obsidian as source of truth | Phase 1 (architecture) | Code review: no vault → DB sync code exists |
| Embedding cost spiral | Semantic linking phase | Monitor API costs after first 100 embeddings |
| Over-linking | Semantic linking phase | Review sample of auto-generated links with user |
| Session cookie expiry | Twitter connector phase | Build auth health check with alerting |
| Thread association complexity | Twitter connector phase | Time-box to 3 days, ship basic version first |

## Sources

- Twitter/X API v2 pricing and tier documentation
- Reddit API changes 2023-2025 documentation
- Community post-mortems on PKM over-engineering
- ChromaDB persistence configuration docs
- Obsidian developer docs on file system access

---
*Pitfalls research for: Personal Knowledge Pipeline*
*Researched: 2026-03-07*
