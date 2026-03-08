import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import Database from 'better-sqlite3';
import { createTestDb } from '../src/storage/db.js';
import type { Db } from '../src/storage/db.js';
import { storeEntities, getEntitiesForContent } from '../src/pipeline/entities.js';
import { seedCategories, getCategoryByName } from '../src/config/categories.js';
import { generateId, now, contentHash } from '../src/shared/utils.js';
import * as schema from '../src/storage/schema.js';

describe('Entities', () => {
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

    // Helper to insert a content row and return its ID
    function insertContent(title: string): string {
        const cat = getCategoryByName(db, 'career')!;
        const id = generateId();
        const timestamp = now();
        db.insert(schema.content).values({
            id,
            title,
            body: `Body of ${title}`,
            contentHash: contentHash(`Body of ${title}`),
            categoryId: cat.id,
            sourcePlatform: 'manual',
            status: 'processed',
            rawData: '{}',
            createdAt: timestamp,
            updatedAt: timestamp,
        }).run();
        return id;
    }

    it('stores entities and links them to content', () => {
        const contentId = insertContent('Test Article');

        storeEntities(db, contentId, [
            { name: 'Rick Rubin', type: 'person' },
            { name: 'reinforcement learning', type: 'topic' },
        ]);

        const linked = getEntitiesForContent(db, contentId);
        expect(linked).toHaveLength(2);

        const names = linked.map(e => e.name);
        expect(names).toContain('Rick Rubin');
        expect(names).toContain('reinforcement learning');
    });

    it('deduplicates entities by name+type', () => {
        const contentId1 = insertContent('Article 1');
        const contentId2 = insertContent('Article 2');

        storeEntities(db, contentId1, [{ name: 'Elon Musk', type: 'person' }]);
        storeEntities(db, contentId2, [{ name: 'Elon Musk', type: 'person' }]);

        // Both should link to the same entity
        const entities1 = getEntitiesForContent(db, contentId1);
        const entities2 = getEntitiesForContent(db, contentId2);
        expect(entities1).toHaveLength(1);
        expect(entities2).toHaveLength(1);
        expect(entities1[0].name).toBe('Elon Musk');

        // Only one entity row should exist
        const allEntities = db.select().from(schema.entities).all();
        const elons = allEntities.filter(e => e.name === 'Elon Musk');
        expect(elons).toHaveLength(1);
    });

    it('same name different type creates separate entities', () => {
        const contentId = insertContent('Test');

        storeEntities(db, contentId, [
            { name: 'Apple', type: 'organization' },
            { name: 'Apple', type: 'topic' },
        ]);

        const linked = getEntitiesForContent(db, contentId);
        expect(linked).toHaveLength(2);
    });

    it('supports all 5 entity types', () => {
        const contentId = insertContent('All Types');

        storeEntities(db, contentId, [
            { name: 'John Doe', type: 'person' },
            { name: 'Acme Corp', type: 'organization' },
            { name: 'machine learning', type: 'topic' },
            { name: 'compound interest', type: 'concept' },
            { name: 'woodworking', type: 'hobby' },
        ]);

        const linked = getEntitiesForContent(db, contentId);
        expect(linked).toHaveLength(5);
        const types = linked.map(e => e.type);
        expect(types).toContain('person');
        expect(types).toContain('organization');
        expect(types).toContain('topic');
        expect(types).toContain('concept');
        expect(types).toContain('hobby');
    });

    it('handles empty entity list gracefully', () => {
        const contentId = insertContent('No Entities');
        storeEntities(db, contentId, []);
        const linked = getEntitiesForContent(db, contentId);
        expect(linked).toHaveLength(0);
    });
});
