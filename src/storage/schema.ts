import { sqliteTable, text, integer, real } from 'drizzle-orm/sqlite-core';

// ─── Categories ──────────────────────────────────────────────────────────────

export const categories = sqliteTable('categories', {
    id: text('id').primaryKey(),
    name: text('name').notNull().unique(),
    description: text('description'),
    active: integer('active', { mode: 'boolean' }).notNull().default(true),
    attention: integer('attention').notNull().default(3), // 1=background, 2=aware, 3=focus
    createdAt: text('created_at').notNull(),
});

// ─── Content ─────────────────────────────────────────────────────────────────

export const content = sqliteTable('content', {
    id: text('id').primaryKey(),
    url: text('url').unique(),
    contentHash: text('content_hash'),
    title: text('title'),
    body: text('body'),
    sourcePlatform: text('source_platform'), // 'twitter', 'reddit', 'youtube', 'manual'
    categoryId: text('category_id').references(() => categories.id),
    status: text('status').notNull().default('inbox'), // 'inbox' | 'processed' | 'archived'
    rawData: text('raw_data'), // Original JSON from source API
    createdAt: text('created_at').notNull(),
    updatedAt: text('updated_at').notNull(),
});

// ─── Sources ─────────────────────────────────────────────────────────────────

export const sources = sqliteTable('sources', {
    id: text('id').primaryKey(),
    platform: text('platform').notNull().unique(), // 'twitter', 'reddit', 'youtube'
    active: integer('active', { mode: 'boolean' }).notNull().default(true),
    lastSyncAt: text('last_sync_at'),
    syncCursor: text('sync_cursor'), // Pagination token for incremental sync
    status: text('status').notNull().default('healthy'), // 'healthy' | 'error' | 'expired'
    errorMessage: text('error_message'),
    platformConfig: text('platform_config'), // JSON blob for platform-specific settings
});

// ─── Links ───────────────────────────────────────────────────────────────────

export const links = sqliteTable('links', {
    id: text('id').primaryKey(),
    sourceId: text('source_id').notNull().references(() => content.id),
    targetId: text('target_id').notNull().references(() => content.id),
    confidence: real('confidence'),
    linkType: text('link_type'), // 'semantic' | 'entity' | 'thread' | 'quote'
    createdBy: text('created_by'), // 'auto-semantic' | 'auto-entity' | 'manual'
    createdAt: text('created_at').notNull(),
});

// ─── Config ──────────────────────────────────────────────────────────────────

export const config = sqliteTable('config', {
    key: text('key').notNull(),
    value: text('value'), // JSON-encoded
    sourceId: text('source_id').references(() => sources.id), // NULL = global
    updatedAt: text('updated_at').notNull(),
});

// ─── Entities ────────────────────────────────────────────────────────────────

export const entities = sqliteTable('entities', {
    id: text('id').primaryKey(),
    name: text('name').notNull(),
    type: text('type').notNull(), // 'person' | 'organization' | 'topic' | 'concept' | 'hobby'
    createdAt: text('created_at').notNull(),
});

// ─── Content-Entity Junction ─────────────────────────────────────────────────

export const contentEntities = sqliteTable('content_entities', {
    contentId: text('content_id').notNull().references(() => content.id),
    entityId: text('entity_id').notNull().references(() => entities.id),
});

// ─── Type Exports ────────────────────────────────────────────────────────────

export type Category = typeof categories.$inferSelect;
export type NewCategory = typeof categories.$inferInsert;
export type Content = typeof content.$inferSelect;
export type NewContent = typeof content.$inferInsert;
export type Source = typeof sources.$inferSelect;
export type NewSource = typeof sources.$inferInsert;
export type Link = typeof links.$inferSelect;
export type NewLink = typeof links.$inferInsert;
export type Config = typeof config.$inferSelect;
export type NewConfig = typeof config.$inferInsert;
export type Entity = typeof entities.$inferSelect;
export type NewEntity = typeof entities.$inferInsert;
export type ContentEntity = typeof contentEntities.$inferSelect;
export type NewContentEntity = typeof contentEntities.$inferInsert;
