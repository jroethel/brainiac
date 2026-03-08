import { eq } from 'drizzle-orm';
import { normalizeContent, type RawContent, type NormalizedContent } from './normalizer.js';
import { categorizeContent, type CategorizationResult } from './categorizer.js';
import { extractEntities, storeEntities, type ExtractedEntity } from './entities.js';
import { content as contentTable } from '../storage/schema.js';
import { getCategoryByName } from '../config/categories.js';
import { generateId, now } from '../shared/utils.js';
import type { Db } from '../storage/db.js';
import type { Content } from '../storage/schema.js';

// ─── Types ───────────────────────────────────────────────────────────────────

export interface PipelineResult {
    content: Content;
    categorization: CategorizationResult;
    entities: ExtractedEntity[];
    skipped: false;
}

export interface PipelineSkipped {
    reason: 'duplicate_url' | 'duplicate_hash';
    existingId: string;
    skipped: true;
}

export interface PipelineOptions {
    confidenceThreshold?: number;
    model?: string;
    skipLlm?: boolean;       // Skip LLM calls (for testing)
    skipEntities?: boolean;   // Skip entity extraction
}

// ─── Dedup Check ─────────────────────────────────────────────────────────────

function findDuplicate(
    db: Db,
    normalized: NormalizedContent,
): { reason: 'duplicate_url' | 'duplicate_hash'; existingId: string } | null {
    // Check URL
    if (normalized.url) {
        const byUrl = db
            .select({ id: contentTable.id })
            .from(contentTable)
            .where(eq(contentTable.url, normalized.url))
            .get();
        if (byUrl) return { reason: 'duplicate_url', existingId: byUrl.id };
    }

    // Check content hash
    if (normalized.contentHash) {
        const byHash = db
            .select({ id: contentTable.id })
            .from(contentTable)
            .where(eq(contentTable.contentHash, normalized.contentHash))
            .get();
        if (byHash) return { reason: 'duplicate_hash', existingId: byHash.id };
    }

    return null;
}

// ─── Pipeline ────────────────────────────────────────────────────────────────

/**
 * Process raw content through the full pipeline:
 * normalize → dedup → categorize → extract entities → store
 *
 * Returns PipelineResult on success, PipelineSkipped if duplicate.
 */
export async function processContent(
    db: Db,
    raw: RawContent,
    options?: PipelineOptions,
): Promise<PipelineResult | PipelineSkipped> {
    // 1. Normalize
    const normalized = normalizeContent(raw);

    // 2. Dedup check
    const duplicate = findDuplicate(db, normalized);
    if (duplicate) {
        return { ...duplicate, skipped: true };
    }

    // 3. Categorize
    const categorization = await categorizeContent(normalized, {
        confidenceThreshold: options?.confidenceThreshold,
        model: options?.model,
        skipLlm: options?.skipLlm,
    });

    // 4. Extract entities
    let extractedEntities: ExtractedEntity[] = [];
    if (!options?.skipEntities) {
        extractedEntities = await extractEntities(normalized, {
            model: options?.model,
        });
    }

    // 5. Resolve category ID
    const category = getCategoryByName(db, categorization.categoryName);
    const categoryId = category?.id ?? null;

    // 6. Store content
    const timestamp = now();
    const contentId = generateId();

    db.insert(contentTable).values({
        id: contentId,
        url: normalized.url,
        contentHash: normalized.contentHash,
        title: normalized.title,
        body: normalized.body,
        sourcePlatform: normalized.sourcePlatform,
        categoryId,
        status: 'processed',
        rawData: normalized.rawData,
        createdAt: timestamp,
        updatedAt: timestamp,
    }).run();

    // 7. Store entities + link to content
    if (extractedEntities.length > 0) {
        storeEntities(db, contentId, extractedEntities);
    }

    // 8. Return result
    const stored = db
        .select()
        .from(contentTable)
        .where(eq(contentTable.id, contentId))
        .get()!;

    return {
        content: stored,
        categorization,
        entities: extractedEntities,
        skipped: false,
    };
}
