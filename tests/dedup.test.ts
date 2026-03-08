import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import Database from 'better-sqlite3';
import { eq } from 'drizzle-orm';
import { createTestDb } from '../src/storage/db.js';
import type { Db } from '../src/storage/db.js';
import { seedCategories, getCategoryByName } from '../src/config/categories.js';
import { generateId, contentHash, now } from '../src/shared/utils.js';
import * as schema from '../src/storage/schema.js';

describe('Deduplication', () => {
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

    it('rejects duplicate URL inserts', () => {
        const cat = getCategoryByName(db, 'career')!;
        const timestamp = now();

        db.insert(schema.content).values({
            id: generateId(),
            url: 'https://example.com/article-1',
            title: 'First Article',
            body: 'Content body',
            categoryId: cat.id,
            status: 'inbox',
            createdAt: timestamp,
            updatedAt: timestamp,
        }).run();

        expect(() => {
            db.insert(schema.content).values({
                id: generateId(),
                url: 'https://example.com/article-1',
                title: 'Duplicate Article',
                body: 'Different body',
                categoryId: cat.id,
                status: 'inbox',
                createdAt: timestamp,
                updatedAt: timestamp,
            }).run();
        }).toThrow();
    });

    it('allows different URLs', () => {
        const cat = getCategoryByName(db, 'career')!;
        const timestamp = now();

        db.insert(schema.content).values({
            id: generateId(),
            url: 'https://example.com/article-1',
            title: 'First Article',
            body: 'Content body',
            categoryId: cat.id,
            status: 'inbox',
            createdAt: timestamp,
            updatedAt: timestamp,
        }).run();

        expect(() => {
            db.insert(schema.content).values({
                id: generateId(),
                url: 'https://example.com/article-2',
                title: 'Second Article',
                body: 'Different body',
                categoryId: cat.id,
                status: 'inbox',
                createdAt: timestamp,
                updatedAt: timestamp,
            }).run();
        }).not.toThrow();
    });

    it('detects duplicate content by hash', () => {
        const body1 = 'This is the exact same content shared via two URLs';
        const body2 = 'This is the exact same content shared via two URLs';
        const differentBody = 'This is completely different content';

        expect(contentHash(body1)).toBe(contentHash(body2));
        expect(contentHash(body1)).not.toBe(contentHash(differentBody));
    });

    it('content hash ignores leading/trailing whitespace', () => {
        const body1 = '  Some content with spaces  ';
        const body2 = 'Some content with spaces';

        expect(contentHash(body1)).toBe(contentHash(body2));
    });

    it('can find existing content by hash before insert', () => {
        const cat = getCategoryByName(db, 'career')!;
        const timestamp = now();
        const body = 'Unique content body for hash testing';
        const hash = contentHash(body);

        db.insert(schema.content).values({
            id: generateId(),
            url: 'https://example.com/original',
            contentHash: hash,
            title: 'Original',
            body,
            categoryId: cat.id,
            status: 'inbox',
            createdAt: timestamp,
            updatedAt: timestamp,
        }).run();

        const existing = db
            .select()
            .from(schema.content)
            .where(eq(schema.content.contentHash, hash))
            .get();

        expect(existing).toBeDefined();
        expect(existing!.url).toBe('https://example.com/original');
    });
});
