import { eq, and, isNull } from 'drizzle-orm';
import { config } from '../storage/schema.js';
import { now } from '../shared/utils.js';
import type { Db } from '../storage/db.js';
import { z, type ZodType } from 'zod';

// ─── Default Configuration ──────────────────────────────────────────────────

export const DEFAULT_CONFIG: Record<string, string> = {
    'polling.interval_minutes': '30',
    'linking.default_threshold': '0.85',
    'linking.max_per_item': '5',
    'vault.path': '',
};

// ─── Config Operations ──────────────────────────────────────────────────────

/**
 * Get a config value. Resolution order: source-specific → global → default.
 * Returns parsed value via zod schema.
 */
export function getConfig<T>(
    db: Db,
    key: string,
    schema: ZodType<T>,
    sourceId?: string,
): T {
    // Try source-specific first
    if (sourceId) {
        const sourceConfig = db
            .select()
            .from(config)
            .where(and(eq(config.key, key), eq(config.sourceId, sourceId)))
            .get();

        if (sourceConfig?.value != null) {
            return schema.parse(JSON.parse(sourceConfig.value));
        }
    }

    // Try global
    const globalConfig = db
        .select()
        .from(config)
        .where(and(eq(config.key, key), isNull(config.sourceId)))
        .get();

    if (globalConfig?.value != null) {
        return schema.parse(JSON.parse(globalConfig.value));
    }

    // Fall back to default
    const defaultValue = DEFAULT_CONFIG[key];
    if (defaultValue !== undefined) {
        return schema.parse(JSON.parse(defaultValue));
    }

    throw new Error(`Config key not found: ${key}`);
}

/**
 * Get a config value as raw string. Returns undefined if not found.
 */
export function getConfigRaw(
    db: Db,
    key: string,
    sourceId?: string,
): string | undefined {
    if (sourceId) {
        const sourceConfig = db
            .select()
            .from(config)
            .where(and(eq(config.key, key), eq(config.sourceId, sourceId)))
            .get();
        if (sourceConfig?.value != null) return sourceConfig.value;
    }

    const globalConfig = db
        .select()
        .from(config)
        .where(and(eq(config.key, key), isNull(config.sourceId)))
        .get();

    if (globalConfig?.value != null) return globalConfig.value;

    return DEFAULT_CONFIG[key];
}

/**
 * Set a config value. Creates or updates.
 * Pass sourceId for source-specific config, omit for global.
 */
export function setConfig(
    db: Db,
    key: string,
    value: unknown,
    sourceId?: string,
): void {
    const timestamp = now();
    const jsonValue = JSON.stringify(value);
    const resolvedSourceId = sourceId ?? null;

    // Check if exists
    const existing = resolvedSourceId
        ? db
            .select()
            .from(config)
            .where(and(eq(config.key, key), eq(config.sourceId, resolvedSourceId)))
            .get()
        : db
            .select()
            .from(config)
            .where(and(eq(config.key, key), isNull(config.sourceId)))
            .get();

    if (existing) {
        // Update
        if (resolvedSourceId) {
            db.update(config)
                .set({ value: jsonValue, updatedAt: timestamp })
                .where(and(eq(config.key, key), eq(config.sourceId, resolvedSourceId)))
                .run();
        } else {
            db.update(config)
                .set({ value: jsonValue, updatedAt: timestamp })
                .where(and(eq(config.key, key), isNull(config.sourceId)))
                .run();
        }
    } else {
        // Insert
        db.insert(config)
            .values({ key, value: jsonValue, sourceId: resolvedSourceId, updatedAt: timestamp })
            .run();
    }
}

/**
 * Seed default global config values if they don't already exist.
 */
export function seedConfig(db: Db): number {
    let inserted = 0;
    for (const [key, value] of Object.entries(DEFAULT_CONFIG)) {
        if (value === '') continue; // Skip empty defaults (e.g., vault.path)

        const existing = db
            .select()
            .from(config)
            .where(and(eq(config.key, key), isNull(config.sourceId)))
            .get();

        if (!existing) {
            db.insert(config)
                .values({ key, value, sourceId: null, updatedAt: now() })
                .run();
            inserted++;
        }
    }
    return inserted;
}
