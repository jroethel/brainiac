import { ulid } from 'ulid';
import { createHash } from 'node:crypto';

/**
 * Generate a new ULID — time-sortable unique identifier.
 */
export function generateId(): string {
    return ulid();
}

/**
 * Generate a SHA-256 hash of the given text.
 * Used for content deduplication by body text.
 */
export function contentHash(text: string): string {
    return createHash('sha256').update(text.trim()).digest('hex');
}

/**
 * Get current timestamp as ISO string.
 */
export function now(): string {
    return new Date().toISOString();
}

/**
 * Slugify a string for use as a filename or identifier.
 */
export function slugify(text: string): string {
    return text
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');
}
