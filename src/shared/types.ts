import { z } from 'zod';

// ─── Enums ───────────────────────────────────────────────────────────────────

export const ContentStatus = z.enum(['inbox', 'processed', 'archived']);
export type ContentStatus = z.infer<typeof ContentStatus>;

export const SourcePlatform = z.enum(['twitter', 'reddit', 'youtube', 'manual']);
export type SourcePlatform = z.infer<typeof SourcePlatform>;

export const SourceStatus = z.enum(['healthy', 'error', 'expired']);
export type SourceStatus = z.infer<typeof SourceStatus>;

export const LinkType = z.enum(['semantic', 'entity', 'thread', 'quote']);
export type LinkType = z.infer<typeof LinkType>;

export const LinkCreator = z.enum(['auto-semantic', 'auto-entity', 'manual']);
export type LinkCreator = z.infer<typeof LinkCreator>;

export const AttentionLevel = z.number().int().min(1).max(3);
export type AttentionLevel = z.infer<typeof AttentionLevel>;
// 1 = background, 2 = aware, 3 = focus
