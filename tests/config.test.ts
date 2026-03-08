import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import Database from 'better-sqlite3';
import { createTestDb } from '../src/storage/db.js';
import type { Db } from '../src/storage/db.js';
import { getConfig, getConfigRaw, setConfig, seedConfig } from '../src/config/settings.js';
import { generateId } from '../src/shared/utils.js';
import * as schema from '../src/storage/schema.js';
import { z } from 'zod';

describe('Config', () => {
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

    it('seedConfig inserts defaults', () => {
        const inserted = seedConfig(db);
        expect(inserted).toBeGreaterThan(0);
    });

    it('seedConfig is idempotent', () => {
        seedConfig(db);
        const secondRun = seedConfig(db);
        expect(secondRun).toBe(0);
    });

    it('getConfig returns default value', () => {
        const value = getConfig(db, 'polling.interval_minutes', z.number());
        expect(value).toBe(30);
    });

    it('setConfig creates a global config entry', () => {
        setConfig(db, 'vault.path', '/Users/test/vault');
        const value = getConfigRaw(db, 'vault.path');
        expect(value).toBe('"/Users/test/vault"');
    });

    it('setConfig updates existing global config', () => {
        setConfig(db, 'polling.interval_minutes', 15);
        const value = getConfig(db, 'polling.interval_minutes', z.number());
        expect(value).toBe(15);
    });

    it('source-specific config overrides global', () => {
        const sourceId = generateId();
        db.insert(schema.sources).values({
            id: sourceId,
            platform: 'twitter',
            active: true,
            status: 'healthy',
        }).run();

        setConfig(db, 'polling.interval_minutes', 30);
        setConfig(db, 'polling.interval_minutes', 15, sourceId);

        const globalValue = getConfig(db, 'polling.interval_minutes', z.number());
        expect(globalValue).toBe(30);

        const sourceValue = getConfig(db, 'polling.interval_minutes', z.number(), sourceId);
        expect(sourceValue).toBe(15);
    });

    it('falls through from source-specific to global to default', () => {
        const sourceId = generateId();
        db.insert(schema.sources).values({
            id: sourceId,
            platform: 'reddit',
            active: true,
            status: 'healthy',
        }).run();

        const value = getConfig(db, 'polling.interval_minutes', z.number(), sourceId);
        expect(value).toBe(30);
    });

    it('throws for unknown config key with no default', () => {
        expect(() => {
            getConfig(db, 'nonexistent.key', z.string());
        }).toThrow('Config key not found');
    });
});
