import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import Database from 'better-sqlite3';
import { createTestDb } from '../src/storage/db.js';
import { seedCategories, getAllCategories, getCategoryByName, getActiveCategories, INITIAL_CATEGORIES } from '../src/config/categories.js';
import type { Db } from '../src/storage/db.js';

describe('Categories', () => {
    let sqlite: Database.Database;
    let db: Db;

    beforeEach(() => {
        const testDb = createTestDb();
        sqlite = testDb.sqlite;
        db = testDb.db;
    });

    afterEach(() => {
        sqlite.close();
    });

    it('seeds all 9 categories (8 + uncategorized)', () => {
        const inserted = seedCategories(db);
        expect(inserted).toBe(9);

        const all = getAllCategories(db);
        expect(all).toHaveLength(9);
    });

    it('seeding is idempotent', () => {
        seedCategories(db);
        const secondRun = seedCategories(db);
        expect(secondRun).toBe(0);

        const all = getAllCategories(db);
        expect(all).toHaveLength(9);
    });

    it('all categories start as active with focus attention', () => {
        seedCategories(db);
        const all = getAllCategories(db);

        for (const cat of all) {
            expect(cat.active).toBe(true);
            expect(cat.attention).toBe(3);
        }
    });

    it('getCategoryByName returns correct category', () => {
        seedCategories(db);
        const cat = getCategoryByName(db, 'ai-agentic');

        expect(cat).toBeDefined();
        expect(cat!.name).toBe('ai-agentic');
        expect(cat!.description).toBe('AI agentic coding, tools, and workflows');
    });

    it('getCategoryByName returns undefined for unknown', () => {
        seedCategories(db);
        const cat = getCategoryByName(db, 'nonexistent');
        expect(cat).toBeUndefined();
    });

    it('getActiveCategories returns all when all are active', () => {
        seedCategories(db);
        const active = getActiveCategories(db);
        expect(active).toHaveLength(9);
    });

    it('uncategorized category exists', () => {
        seedCategories(db);
        const cat = getCategoryByName(db, 'uncategorized');
        expect(cat).toBeDefined();
        expect(cat!.description).toContain('Inbox fallback');
    });

    it('initial categories match expected names', () => {
        const expectedNames = INITIAL_CATEGORIES.map(c => c.name);
        expect(expectedNames).toContain('career');
        expect(expectedNames).toContain('ai-agentic');
        expect(expectedNames).toContain('investing');
        expect(expectedNames).toContain('ai-incomegen');
        expect(expectedNames).toContain('philosophy');
        expect(expectedNames).toContain('parenting');
        expect(expectedNames).toContain('neurodivergence');
        expect(expectedNames).toContain('health');
        expect(expectedNames).toContain('uncategorized');
    });
});
