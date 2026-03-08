import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { createDb, initializeDb } from '../src/storage/db.js';
import Database from 'better-sqlite3';

describe('Schema', () => {
    let sqlite: Database.Database;

    beforeEach(() => {
        // Use in-memory database for tests
        sqlite = new Database(':memory:');
        sqlite.pragma('foreign_keys = ON');
    });

    afterEach(() => {
        sqlite.close();
    });

    it('creates all 5 tables', () => {
        initializeDb(sqlite);

        const tables = sqlite
            .prepare("SELECT name FROM sqlite_master WHERE type='table' ORDER BY name")
            .all() as { name: string }[];

        const tableNames = tables.map(t => t.name);

        expect(tableNames).toContain('categories');
        expect(tableNames).toContain('content');
        expect(tableNames).toContain('sources');
        expect(tableNames).toContain('links');
        expect(tableNames).toContain('config');
    });

    it('categories table has correct columns', () => {
        initializeDb(sqlite);

        const columns = sqlite.prepare('PRAGMA table_info(categories)').all() as { name: string }[];
        const colNames = columns.map(c => c.name);

        expect(colNames).toEqual(
            expect.arrayContaining(['id', 'name', 'description', 'active', 'attention', 'created_at'])
        );
    });

    it('content table has correct columns', () => {
        initializeDb(sqlite);

        const columns = sqlite.prepare('PRAGMA table_info(content)').all() as { name: string }[];
        const colNames = columns.map(c => c.name);

        expect(colNames).toEqual(
            expect.arrayContaining([
                'id', 'url', 'content_hash', 'title', 'body',
                'source_platform', 'category_id', 'status', 'raw_data',
                'created_at', 'updated_at'
            ])
        );
    });

    it('sources table has platform_config column', () => {
        initializeDb(sqlite);

        const columns = sqlite.prepare('PRAGMA table_info(sources)').all() as { name: string }[];
        const colNames = columns.map(c => c.name);

        expect(colNames).toContain('platform_config');
        expect(colNames).toContain('active');
    });

    it('links table has created_by column', () => {
        initializeDb(sqlite);

        const columns = sqlite.prepare('PRAGMA table_info(links)').all() as { name: string }[];
        const colNames = columns.map(c => c.name);

        expect(colNames).toContain('created_by');
    });

    it('config table has source_id column', () => {
        initializeDb(sqlite);

        const columns = sqlite.prepare('PRAGMA table_info(config)').all() as { name: string }[];
        const colNames = columns.map(c => c.name);

        expect(colNames).toContain('source_id');
    });

    it('is idempotent — running initializeDb twice does not error', () => {
        initializeDb(sqlite);
        expect(() => initializeDb(sqlite)).not.toThrow();
    });
});
