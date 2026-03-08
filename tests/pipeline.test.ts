import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import Database from 'better-sqlite3';
import { createTestDb } from '../src/storage/db.js';
import type { Db } from '../src/storage/db.js';
import { processContent, type PipelineResult, type PipelineSkipped } from '../src/pipeline/pipeline.js';
import { seedCategories } from '../src/config/categories.js';
import { getEntitiesForContent } from '../src/pipeline/entities.js';
import type { RawContent } from '../src/pipeline/normalizer.js';
import * as schema from '../src/storage/schema.js';

describe('Pipeline', () => {
    let sqlite: Database.Database;
    let db: Db;

    beforeEach(() => {
        const testDb = createTestDb();
        sqlite = testDb.sqlite;
        db = testDb.db;
        seedCategories(db);
    });

    afterEach(() => {
        sqlite.close();
    });

    it('processes manual content end-to-end (keyword mode)', async () => {
        const raw: RawContent = {
            platform: 'manual',
            url: 'https://example.com/ai-article',
            rawData: {
                title: 'Building LLM Agents',
                body: 'This article covers how to build an LLM agent with embedding and RAG using Claude and GPT for prompt engineering.',
            },
        };

        const result = await processContent(db, raw, { skipLlm: true, skipEntities: true });
        expect(result.skipped).toBe(false);

        const r = result as PipelineResult;
        expect(r.content.title).toBe('Building LLM Agents');
        expect(r.content.status).toBe('processed');
        expect(r.categorization.categoryName).toBe('ai-agentic');
        expect(r.categorization.method).toBe('keyword');
    });

    it('rejects duplicate URL on second insert', async () => {
        const raw: RawContent = {
            platform: 'manual',
            url: 'https://example.com/unique-url',
            rawData: { title: 'First', body: 'Content here' },
        };

        const first = await processContent(db, raw, { skipLlm: true, skipEntities: true });
        expect(first.skipped).toBe(false);

        const second = await processContent(db, raw, { skipLlm: true, skipEntities: true });
        expect(second.skipped).toBe(true);
        expect((second as PipelineSkipped).reason).toBe('duplicate_url');
    });

    it('rejects duplicate content hash', async () => {
        const raw1: RawContent = {
            platform: 'manual',
            url: 'https://a.com/first',
            rawData: { title: 'Title A', body: 'Exact same body content for hash check' },
        };
        const raw2: RawContent = {
            platform: 'manual',
            url: 'https://b.com/second',
            rawData: { title: 'Title B', body: 'Exact same body content for hash check' },
        };

        await processContent(db, raw1, { skipLlm: true, skipEntities: true });
        const second = await processContent(db, raw2, { skipLlm: true, skipEntities: true });
        expect(second.skipped).toBe(true);
        expect((second as PipelineSkipped).reason).toBe('duplicate_hash');
    });

    it('falls back to uncategorized for unrecognized content', async () => {
        const raw: RawContent = {
            platform: 'manual',
            rawData: { title: 'Random', body: 'A beautiful sunset over the ocean.' },
        };

        const result = await processContent(db, raw, { skipLlm: true, skipEntities: true });
        const r = result as PipelineResult;
        expect(r.categorization.categoryName).toBe('uncategorized');
        expect(r.categorization.method).toBe('fallback');
    });

    it('stores content in database', async () => {
        const raw: RawContent = {
            platform: 'manual',
            url: 'https://example.com/stored',
            rawData: { title: 'Stored Content', body: 'Will be in DB' },
        };

        await processContent(db, raw, { skipLlm: true, skipEntities: true });

        const rows = db.select().from(schema.content).all();
        expect(rows).toHaveLength(1);
        expect(rows[0].title).toBe('Stored Content');
        expect(rows[0].url).toBe('https://example.com/stored');
    });

    it('processes twitter content', async () => {
        const raw: RawContent = {
            platform: 'twitter',
            url: 'https://x.com/user/status/123',
            rawData: {
                text: 'Just deployed a new LLM agent with RAG and embedding pipeline using Claude',
                author: 'testuser',
            },
        };

        const result = await processContent(db, raw, { skipLlm: true, skipEntities: true });
        const r = result as PipelineResult;
        expect(r.content.sourcePlatform).toBe('twitter');
        expect(r.content.title).toContain('@testuser');
    });
});
