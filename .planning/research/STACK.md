# Stack Research

**Domain:** Personal Knowledge Pipeline / Highlight Aggregator
**Researched:** 2026-03-07
**Confidence:** HIGH

## Recommended Stack

### Core Technologies

| Technology | Version | Purpose | Why Recommended |
|------------|---------|---------|-----------------|
| TypeScript | 5.x | Primary language for all services | Type safety across MCP server, API integrations, and web frontend. Shared types between layers. |
| Node.js | 22 LTS | Runtime for ingestion service, MCP server, web backend | Async-first, excellent for polling/webhook patterns. Native fetch API. |
| SQLite + better-sqlite3 | 3.x | Primary structured database | Local-first, zero-config, portable to VPS. Excellent for single-user systems. WAL mode for concurrent reads. |
| ChromaDB | 0.5.x | Vector database for semantic search and linking | Lightweight, embeddable, Python/JS clients. Perfect for local-first personal use. Stores embeddings alongside metadata. |
| Next.js | 15.x | Web frontend + API routes | React-based, server components, API routes as lightweight backend. Great DX. |
| @modelcontextprotocol/sdk | 1.x | MCP server implementation | Official TypeScript SDK from Anthropic. Supports tools, resources, prompts. Stable for production. |

### Supporting Libraries

| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| twitter-api-v2 | 1.x | Twitter/X API client (paid tier) | For bookmarks, tweets, threads retrieval. Handles OAuth 2.0 PKCE. Only needed if using official API ($100/mo). |
| playwright | 1.x | Browser automation for Twitter capture | Alternative to paid API — internal API interception via logged-in session. Handles mobile-captured bookmarks. |
| snoowrap | 1.x | Reddit API wrapper | For saved posts retrieval. Handles OAuth script-type auth. |
| youtube-transcript | 1.x | YouTube transcript extraction | Extracts captions without YouTube Data API auth. Pair with googleapis for playlist monitoring. |
| googleapis | 140.x | YouTube Data API + Google Drive API | Playlist items listing, Google Drive file access. |
| openai (for embeddings) | 4.x | Text embedding generation | `text-embedding-3-small` for semantic similarity. Cost-effective, high quality. |
| node-cron | 3.x | Scheduled polling | Cron-based scheduling for bookmark/save syncing. |
| gray-matter | 4.x | Markdown frontmatter parsing | Read/write Obsidian-compatible markdown with YAML frontmatter. |
| puppeteer | 23.x | Tweet/thread screenshot capture | CSS-accurate visual capture of tweets and threads. |
| drizzle-orm | 0.36.x | TypeScript ORM for SQLite | Type-safe database queries, migrations, schema management. |
| zod | 3.x | Runtime schema validation | Validate API responses, config, and MCP inputs/outputs. |

### Development Tools

| Tool | Purpose | Notes |
|------|---------|-------|
| tsx | TypeScript execution | Fast dev iteration without build step |
| vitest | Testing framework | Compatible with TypeScript, fast, good DX |
| ESLint + Prettier | Code quality | Standard linting and formatting |
| dotenv | Environment config | API keys, tokens, paths |

## Installation

```bash
# Core
npm install typescript @modelcontextprotocol/sdk better-sqlite3 chromadb next react react-dom

# Platform APIs
npm install twitter-api-v2 snoowrap googleapis youtube-transcript

# Utilities
npm install openai node-cron gray-matter puppeteer drizzle-orm zod

# Dev dependencies
npm install -D tsx vitest @types/better-sqlite3 @types/node eslint prettier drizzle-kit
```

## Alternatives Considered

| Recommended | Alternative | When to Use Alternative |
|-------------|-------------|-------------------------|
| SQLite | PostgreSQL | If deploying multi-user or need advanced queries. Overkill for single-user local-first. |
| ChromaDB | Qdrant / Pinecone | If scale exceeds local resources. Pinecone for managed cloud. Qdrant for self-hosted with more features. |
| Puppeteer | Playwright | If cross-browser testing needed. Puppeteer simpler for Chrome-only screenshot use case. |
| snoowrap | Raw Reddit API | If snoowrap is unmaintained; raw fetch with OAuth is straightforward. |
| drizzle-orm | Prisma | If you prefer Prisma's DX. Drizzle is lighter, better for SQLite, more SQL-native. |
| OpenAI embeddings | Gemini embeddings API | If staying fully in Google ecosystem. OpenAI embeddings are more widely used, well-documented. |

## What NOT to Use

| Avoid | Why | Use Instead |
|-------|-----|-------------|
| MongoDB | Overhead for single-user, schema flexibility not needed here | SQLite + ChromaDB |
| Twitter API v1.1 | Deprecated, bookmarks not supported | Internal API via session + Playwright, or paid API v2 |
| jsonwebtoken for auth | CommonJS issues with modern ESM setups | jose (ESM-native JWT) |
| Electron for desktop | Heavy, unnecessary when web UI + local service works | Next.js web frontend |
| Full Obsidian plugin | Complex lifecycle, not needed for external file writes | Direct vault file system access with gray-matter |

## Stack Patterns by Variant

**If embedding costs are a concern:**
- Use Gemini's free embedding API (models/text-embedding-004)
- Because Google offers generous free tier for embeddings

**If Reddit API approval is blocked:**
- Use PRAW (Python) as a sidecar service for Reddit only
- Because Python Reddit libraries are more mature and maintained

**If deploying to VPS:**
- Add PostgreSQL as optional database backend
- Because SQLite write concurrency is limited under load

**If avoiding Twitter API cost ($100/mo):**
- Use Playwright with session cookies to poll internal GraphQL bookmarks endpoint
- Alternatively, use passive interception userscript approach (twitter-bookmarks-downloader)
- Discord share-to-channel as explicit mobile capture path
- Official API becomes optional fallback, not a requirement

## Version Compatibility

| Package A | Compatible With | Notes |
|-----------|-----------------|-------|
| Node.js 22 | TypeScript 5.x, Next.js 15.x | LTS through April 2027 |
| better-sqlite3 3.x | Node.js 22 | Needs node-gyp build tools |
| ChromaDB 0.5.x | Node.js 18+ | Requires Python runtime for server mode |
| twitter-api-v2 1.x | Node.js 16+ | OAuth 2.0 PKCE built-in |

## Sources

- X/Twitter API v2 documentation — bookmarks endpoint, OAuth 2.0 requirements
- Reddit API documentation — /api/user/{username}/saved endpoint, script-type OAuth
- YouTube Data API v3 — playlistItems.list, captions.list/download
- MCP TypeScript SDK (github.com/modelcontextprotocol/typescript-sdk) — v1.x stable
- Obsidian Developer Docs — Vault API, file system access patterns
- ChromaDB documentation — embedding storage, similarity search

---
*Stack research for: Personal Knowledge Pipeline*
*Researched: 2026-03-07*
