# Brainiac — Concepts (LEARN-01)

*Living document — updated each phase.*

## What is an ORM?

An **Object-Relational Mapper** translates between your code's objects/types and database rows. Instead of writing raw SQL, you call typed functions. **Drizzle ORM** is our ORM — it generates SQL from TypeScript, giving type safety at compile time.

```typescript
// Without ORM (raw SQL):
db.prepare('SELECT * FROM categories WHERE name = ?').get('career');

// With Drizzle ORM (typed):
db.select().from(categories).where(eq(categories.name, 'career')).get();
```

**Why it matters:** Typos in SQL are runtime errors. Typos in Drizzle code are compile-time errors.

## What is SQLite WAL Mode?

**Write-Ahead Logging** changes how SQLite writes data. Default mode locks the whole database during writes. WAL mode lets readers continue while a write is happening — only one writer at a time, but reads aren't blocked.

We enable it with: `sqlite.pragma('journal_mode = WAL')`

**When it matters:** A polling job writing new content while you're querying via dashboard or MCP.

## What is Content Normalization?

Converting platform-specific data (tweet JSON, Reddit API response) into a **unified format** that the rest of the pipeline understands. Every connector outputs the same shape:

```
Raw tweet JSON → normalizeTwitter() → NormalizedContent { title, body, url, ... }
Raw Reddit JSON → normalizeReddit() → NormalizedContent { title, body, url, ... }
```

This means the categorizer, entity extractor, and storage layer don't need to know which platform the content came from.

## What is a ULID?

**Universally Unique Lexicographically Sortable Identifier.** Like a UUID but:
- Time-sortable (ULIDs created later sort after earlier ones)
- 128-bit, 26 characters as Crockford's Base32
- No coordination needed (no database sequence)

Example: `01ARZ3NDEKTSV4RRFFQ69G5FAV`

## What are Embeddings? (preview)

Vector representations of text. The sentence "machine learning is transforming healthcare" becomes a list of 768+ numbers. Similar sentences produce similar number lists. This enables **semantic search** — find related content by meaning, not just keywords.

Used in Phase 5 for auto-linking content across categories.
