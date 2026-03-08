# Brainiac — Resources (LEARN-03)

*Living document — curated links, videos, and docs worth studying.*

## Core Technologies

### Drizzle ORM
- [Drizzle Docs](https://orm.drizzle.team/docs/overview) — Official documentation, start here
- [Drizzle with SQLite](https://orm.drizzle.team/docs/get-started-sqlite) — SQLite-specific guide
- [Drizzle Kit](https://orm.drizzle.team/kit-docs/overview) — Migration/push tooling

### better-sqlite3
- [GitHub Repo](https://github.com/WiseLibs/better-sqlite3) — API docs and usage patterns
- [Performance](https://github.com/WiseLibs/better-sqlite3/blob/master/docs/performance.md) — Why synchronous is faster

### Vitest
- [Getting Started](https://vitest.dev/guide/) — Test runner setup
- [API Reference](https://vitest.dev/api/) — describe, it, expect, beforeEach, etc.

### Zod
- [Zod Docs](https://zod.dev/) — Schema validation and type inference
- [Zod + TypeScript patterns](https://zod.dev/?id=type-inference) — Infer types from schemas

### TypeScript
- [TypeScript Handbook](https://www.typescriptlang.org/docs/handbook/) — Official guide
- [TSConfig Reference](https://www.typescriptlang.org/tsconfig) — All compiler options explained

## AI / LLM Integration

### Anthropic SDK
- [Anthropic TypeScript SDK](https://github.com/anthropics/anthropic-sdk-typescript) — The SDK we use via z.ai proxy
- [Messages API](https://docs.anthropic.com/en/api/messages) — API reference for message creation

### Embeddings (Phase 5 preview)
- [OpenAI Embeddings Guide](https://platform.openai.com/docs/guides/embeddings) — Concepts and usage
- [ChromaDB](https://docs.trychroma.com/) — Vector database we'll use for semantic search

## Architecture Patterns

### Content Pipelines
- [ETL vs ELT](https://www.ibm.com/think/topics/etl-vs-elt) — Extract-Transform-Load patterns
- [Node.js Streams](https://nodejs.org/api/stream.html) — For future streaming pipeline needs

### SQLite at Scale
- [SQLite in Production](https://www.sqlite.org/whentouse.html) — When SQLite is (and isn't) right
- [WAL Mode](https://www.sqlite.org/wal.html) — Write-ahead logging explained in depth

## Browser Automation

### Playwright
- [Playwright Docs](https://playwright.dev/docs/intro) — Getting started guide
- [Network Interception](https://playwright.dev/docs/network) — Request/response interception (how we capture GraphQL)
- [Browser Contexts](https://playwright.dev/docs/browser-contexts) — Isolated sessions with cookies
- [Authentication](https://playwright.dev/docs/auth) — Saving and reusing auth state

### Twitter/X Internal API Scraping
- [dev.to: Scraping Twitter with Playwright](https://dev.to) — Step-by-step guide with code
- [GitHub: twitter-bookmarks-playwright](https://github.com) — Reference implementations
- [HN: X scraping approaches](https://news.ycombinator.com) — Community experiences and gotchas
- [Reddit: r/webscraping Twitter](https://reddit.com) — Real-world challenges and solutions

**Key learnings from research:**
- Twitter's frontend uses GraphQL heavily — intercepting these calls gives structured JSON
- Cookie lifetime is typically days to weeks before re-auth needed
- GraphQL query IDs can change without notice — requires maintenance
- Account risk is low for personal use at low polling frequency (every 30 min)
- Playwright's network interception is more stable than HTML scraping

## HTTP Frameworks

### Fastify
- [Fastify Docs](https://fastify.dev/docs/latest/) — Official documentation
- [Fastify vs Express](https://fastify.dev/benchmarks/) — Performance benchmarks
- [Schema Validation](https://fastify.dev/docs/latest/Reference/Validation-and-Serialization/) — Built-in JSON Schema validation
