import { eq } from 'drizzle-orm';
import { categories, type NewCategory } from '../storage/schema.js';
import { generateId, now } from '../shared/utils.js';
import type { Db } from '../storage/db.js';

// ─── Initial Category Definitions ────────────────────────────────────────────

export interface CategoryDefinition {
    name: string;
    description: string;
    active: boolean;
    attention: number; // 1 = background, 2 = aware, 3 = focus
}

export const INITIAL_CATEGORIES: CategoryDefinition[] = [
    { name: 'career', description: 'Career development and professional growth', active: true, attention: 3 },
    { name: 'ai-agentic', description: 'AI agentic coding, tools, and workflows', active: true, attention: 3 },
    { name: 'investing', description: 'Stock market, financial markets, investment strategies', active: true, attention: 3 },
    { name: 'ai-incomegen', description: 'AI-powered income generation strategies', active: true, attention: 3 },
    { name: 'philosophy', description: 'Philosophy, thinking frameworks, mental models', active: true, attention: 3 },
    { name: 'parenting', description: 'Parenting strategies and resources', active: true, attention: 3 },
    { name: 'neurodivergence', description: 'Neurodivergence resources, strategies, community', active: true, attention: 3 },
    { name: 'health', description: 'Health, fitness, wellness', active: true, attention: 3 },
    { name: 'uncategorized', description: 'Inbox fallback for unclassified content', active: true, attention: 3 },
];

// ─── Seeding ─────────────────────────────────────────────────────────────────

/**
 * Seed the database with initial categories if they don't already exist.
 * Returns the number of categories inserted.
 */
export function seedCategories(db: Db): number {
    const timestamp = now();
    let inserted = 0;

    for (const cat of INITIAL_CATEGORIES) {
        // Check if already exists
        const existing = db
            .select()
            .from(categories)
            .where(eq(categories.name, cat.name))
            .get();

        if (!existing) {
            const newCat: NewCategory = {
                id: generateId(),
                name: cat.name,
                description: cat.description,
                active: cat.active,
                attention: cat.attention,
                createdAt: timestamp,
            };
            db.insert(categories).values(newCat).run();
            inserted++;
        }
    }

    return inserted;
}

// ─── Category Operations ─────────────────────────────────────────────────────

/** Get all active categories. */
export function getActiveCategories(db: Db) {
    return db.select().from(categories).where(eq(categories.active, true)).all();
}

/** Get category by name. */
export function getCategoryByName(db: Db, name: string) {
    return db.select().from(categories).where(eq(categories.name, name)).get();
}

/** Get the uncategorized/inbox category. */
export function getUncategorizedCategory(db: Db) {
    return getCategoryByName(db, 'uncategorized');
}

/** Get all categories, ordered by attention level descending. */
export function getAllCategories(db: Db) {
    return db.select().from(categories).all();
}
