import { contentHash } from '../shared/utils.js';

// ─── Types ───────────────────────────────────────────────────────────────────

export interface RawContent {
    platform: 'twitter' | 'reddit' | 'youtube' | 'manual';
    url?: string;
    rawData: Record<string, unknown>;
}

export interface ImageRef {
    originalUrl: string;
    localPath: string | null;
    size: number | null;
    requiresAuth: boolean;
    status: 'pending' | 'fetched' | 'linked' | 'failed';
}

export interface NormalizedContent {
    url: string | null;
    title: string;
    body: string;
    sourcePlatform: string;
    rawData: string;
    contentHash: string;
    images: ImageRef[];
}

// ─── Platform Normalizer Signature ───────────────────────────────────────────

export type PlatformNormalizer = (raw: RawContent) => NormalizedContent;

// ─── Platform-Specific Normalizers ───────────────────────────────────────────

/**
 * Manual content normalizer — simplest path, used for testing and direct input.
 */
function normalizeManual(raw: RawContent): NormalizedContent {
    const data = raw.rawData as { title?: string; body?: string; images?: string[] };
    const title = data.title || 'Untitled';
    const body = data.body || '';

    // Extract image URLs if provided
    const images: ImageRef[] = (data.images || []).map(url => ({
        originalUrl: url,
        localPath: null,
        size: null,
        requiresAuth: false,
        status: 'pending' as const,
    }));

    return {
        url: raw.url || null,
        title,
        body,
        sourcePlatform: 'manual',
        rawData: JSON.stringify(raw.rawData),
        contentHash: contentHash(body),
        images,
    };
}

/**
 * Twitter normalizer stub — real implementation in Phase 3.
 */
function normalizeTwitter(raw: RawContent): NormalizedContent {
    const data = raw.rawData as { text?: string; author?: string; images?: string[] };
    const author = data.author || 'unknown';
    const text = data.text || '';
    const title = `@${author}: ${text.slice(0, 60)}${text.length > 60 ? '...' : ''}`;

    const images: ImageRef[] = (data.images || []).map(url => ({
        originalUrl: url,
        localPath: null,
        size: null,
        requiresAuth: false,
        status: 'pending' as const,
    }));

    return {
        url: raw.url || null,
        title,
        body: text,
        sourcePlatform: 'twitter',
        rawData: JSON.stringify(raw.rawData),
        contentHash: contentHash(text),
        images,
    };
}

/**
 * Reddit normalizer stub — real implementation in Phase 6.
 */
function normalizeReddit(raw: RawContent): NormalizedContent {
    const data = raw.rawData as { title?: string; selftext?: string; subreddit?: string };
    const title = data.title || 'Untitled';
    const body = data.selftext || '';
    const subreddit = data.subreddit ? `r/${data.subreddit}` : '';

    return {
        url: raw.url || null,
        title: subreddit ? `${title} (${subreddit})` : title,
        body,
        sourcePlatform: 'reddit',
        rawData: JSON.stringify(raw.rawData),
        contentHash: contentHash(body),
        images: [],
    };
}

/**
 * YouTube normalizer stub — real implementation in Phase 6.
 */
function normalizeYouTube(raw: RawContent): NormalizedContent {
    const data = raw.rawData as { title?: string; transcript?: string; channel?: string };
    const title = data.title || 'Untitled Video';
    const transcript = data.transcript || '';
    const channel = data.channel || 'Unknown Channel';

    return {
        url: raw.url || null,
        title: `${title} — ${channel}`,
        body: transcript,
        sourcePlatform: 'youtube',
        rawData: JSON.stringify(raw.rawData),
        contentHash: contentHash(transcript),
        images: [],
    };
}

// ─── Registry ────────────────────────────────────────────────────────────────

const normalizers: Record<string, PlatformNormalizer> = {
    twitter: normalizeTwitter,
    reddit: normalizeReddit,
    youtube: normalizeYouTube,
    manual: normalizeManual,
};

/**
 * Normalize raw content from any platform into unified format.
 */
export function normalizeContent(raw: RawContent): NormalizedContent {
    const normalizer = normalizers[raw.platform];
    if (!normalizer) {
        throw new Error(`No normalizer for platform: ${raw.platform}`);
    }
    return normalizer(raw);
}

/**
 * Register a custom normalizer for a platform.
 */
export function registerNormalizer(platform: string, normalizer: PlatformNormalizer): void {
    normalizers[platform] = normalizer;
}
