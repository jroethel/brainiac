import { eq, and } from 'drizzle-orm';
import { llmJson } from './llm.js';
import type { NormalizedContent } from './normalizer.js';
import { entities, contentEntities } from '../storage/schema.js';
import { generateId, now } from '../shared/utils.js';
import type { Db } from '../storage/db.js';

// ─── Types ───────────────────────────────────────────────────────────────────

export type EntityType = 'person' | 'organization' | 'topic' | 'concept' | 'hobby';

export interface ExtractedEntity {
    name: string;
    type: EntityType;
}

interface LlmEntityResponse {
    entities: ExtractedEntity[];
}

// ─── LLM Entity Extraction ──────────────────────────────────────────────────

const ENTITY_EXTRACTION_PROMPT = `You are an entity extractor. Given a piece of content, extract named entities.

Entity types:
- person: Named people (e.g., "Rick Rubin", "Elon Musk")
- organization: Companies, institutions, agencies (e.g., "Google", "Y Combinator", "FDA")
- topic: Specific subjects or fields (e.g., "reinforcement learning", "kettlebell training")
- concept: Ideas, mental models, frameworks (e.g., "second-order thinking", "compound interest")
- hobby: Personal activities and interests (e.g., "woodworking", "chess", "home automation")

Rules:
- Extract only clearly mentioned entities, don't infer
- Normalize names (e.g., "@elonmusk" → "Elon Musk")
- Keep names concise but recognizable
- Maximum 10 entities per content item

Respond with ONLY a JSON object:
{"entities": [{"name": "Entity Name", "type": "person"}, ...]}`;

/**
 * Extract entities from content using LLM.
 */
export async function extractEntities(
    content: NormalizedContent,
    options?: { model?: string },
): Promise<ExtractedEntity[]> {
    try {
        const snippet = `Title: ${content.title}\n\n${content.body.slice(0, 2000)}`;
        const response = await llmJson<LlmEntityResponse>(
            ENTITY_EXTRACTION_PROMPT,
            snippet,
            { model: options?.model || process.env.LLM_ENTITY_MODEL },
        );

        // Validate entity types
        const validTypes: EntityType[] = ['person', 'organization', 'topic', 'concept', 'hobby'];
        return (response.entities || []).filter(e =>
            e.name && e.type && validTypes.includes(e.type)
        );
    } catch {
        // LLM call failed — return empty entities (non-blocking)
        return [];
    }
}

// ─── Entity Storage ──────────────────────────────────────────────────────────

/**
 * Store extracted entities and link them to content.
 * Deduplicates entities by name+type — reuses existing entity records.
 */
export function storeEntities(
    db: Db,
    contentId: string,
    extracted: ExtractedEntity[],
): void {
    const timestamp = now();

    for (const entity of extracted) {
        // Find or create entity
        const existing = db
            .select()
            .from(entities)
            .where(and(eq(entities.name, entity.name), eq(entities.type, entity.type)))
            .get();

        let entityId: string;
        if (existing) {
            entityId = existing.id;
        } else {
            entityId = generateId();
            db.insert(entities).values({
                id: entityId,
                name: entity.name,
                type: entity.type,
                createdAt: timestamp,
            }).run();
        }

        // Link entity to content (ignore if already linked)
        try {
            db.insert(contentEntities).values({
                contentId,
                entityId,
            }).run();
        } catch {
            // Already linked — ignore duplicate
        }
    }
}

/**
 * Get all entities linked to a content item.
 */
export function getEntitiesForContent(db: Db, contentId: string): ExtractedEntity[] {
    const rows = db
        .select({
            name: entities.name,
            type: entities.type,
        })
        .from(contentEntities)
        .innerJoin(entities, eq(contentEntities.entityId, entities.id))
        .where(eq(contentEntities.contentId, contentId))
        .all();

    return rows as ExtractedEntity[];
}
