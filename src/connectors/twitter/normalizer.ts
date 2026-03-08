import { contentHash } from '../../shared/utils.js';
import type { NormalizedContent, ImageRef } from '../../pipeline/normalizer.js';
import type { RawContent } from '../../pipeline/normalizer.js';
import type { RawTweet, ThreadContext } from './types.js';

/**
 * Convert a RawTweet into a RawContent that can be fed through the pipeline.
 */
export function tweetToRawContent(tweet: RawTweet): RawContent {
    return {
        platform: 'twitter',
        url: `https://x.com/${tweet.authorUsername}/status/${tweet.id}`,
        rawData: tweet as unknown as Record<string, unknown>,
    };
}

/**
 * Enhanced Twitter normalizer — handles single tweets, threads,
 * quote tweets, retweets (with recommender), and article links.
 */
export function normalizeTwitterEnhanced(raw: RawContent): NormalizedContent {
    const tweet = raw.rawData as unknown as RawTweet;

    if (!tweet.text && !tweet.authorUsername) {
        // Fallback for non-RawTweet data (e.g., manual test input)
        return normalizeTwitterBasic(raw);
    }

    // If the data doesn't have a urls array, it's basic test data — use fallback
    if (!Array.isArray(tweet.urls)) {
        return normalizeTwitterBasic(raw);
    }

    // Check for retweet
    const retweet = tweet.referencedTweets?.find(r => r.type === 'retweeted');
    if (retweet) {
        return normalizeRetweet(tweet, retweet, raw);
    }

    // Check for quote tweet
    const quoteTweet = tweet.referencedTweets?.find(r => r.type === 'quoted');
    if (quoteTweet) {
        return normalizeQuoteTweet(tweet, quoteTweet, raw);
    }

    // Check for article link
    const articleUrl = findArticleUrl(tweet);
    if (articleUrl) {
        return normalizeArticleLink(tweet, articleUrl, raw);
    }

    // Single tweet
    return normalizeSingleTweet(tweet, raw);
}

// ─── Type-Specific Normalizers ───────────────────────────────────────────────

function normalizeSingleTweet(tweet: RawTweet, raw: RawContent): NormalizedContent {
    const title = `@${tweet.authorUsername}: ${truncate(tweet.text, 60)}`;
    const body = formatTweetBody(tweet);

    return {
        url: raw.url || `https://x.com/${tweet.authorUsername}/status/${tweet.id}`,
        title,
        body,
        sourcePlatform: 'twitter',
        rawData: JSON.stringify(raw.rawData),
        contentHash: contentHash(tweet.text),
        images: extractImages(tweet),
    };
}

function normalizeRetweet(
    tweet: RawTweet,
    retweet: NonNullable<RawTweet['referencedTweets']>[0],
    raw: RawContent,
): NormalizedContent {
    const title = `RT @${retweet.authorUsername || 'unknown'} (via @${tweet.authorUsername})`;
    const body = [
        `**Retweeted by @${tweet.authorUsername}** (${tweet.authorDisplayName})`,
        '',
        `> ${retweet.text || tweet.text}`,
        '',
        `*Recommender: @${tweet.authorUsername}*`,
    ].join('\n');

    return {
        url: raw.url || `https://x.com/${tweet.authorUsername}/status/${tweet.id}`,
        title,
        body,
        sourcePlatform: 'twitter',
        rawData: JSON.stringify(raw.rawData),
        contentHash: contentHash(retweet.text || tweet.text),
        images: extractImages(tweet),
    };
}

function normalizeQuoteTweet(
    tweet: RawTweet,
    quoted: NonNullable<RawTweet['referencedTweets']>[0],
    raw: RawContent,
): NormalizedContent {
    const title = `@${tweet.authorUsername} quoting @${quoted.authorUsername || 'unknown'}`;
    const body = [
        `**@${tweet.authorUsername}:**`,
        tweet.text,
        '',
        `> **@${quoted.authorUsername || 'unknown'}:**`,
        `> ${quoted.text || ''}`,
    ].join('\n');

    return {
        url: raw.url || `https://x.com/${tweet.authorUsername}/status/${tweet.id}`,
        title,
        body,
        sourcePlatform: 'twitter',
        rawData: JSON.stringify(raw.rawData),
        contentHash: contentHash(`${tweet.text}\n${quoted.text || ''}`),
        images: extractImages(tweet),
    };
}

function normalizeArticleLink(
    tweet: RawTweet,
    articleUrl: string,
    raw: RawContent,
): NormalizedContent {
    const title = `@${tweet.authorUsername}: ${truncate(tweet.text, 50)} [article]`;
    const body = [
        `**@${tweet.authorUsername}:**`,
        tweet.text,
        '',
        `📎 **Linked article:** ${articleUrl}`,
    ].join('\n');

    return {
        url: articleUrl, // Use the article URL as the primary URL
        title,
        body,
        sourcePlatform: 'twitter',
        rawData: JSON.stringify(raw.rawData),
        contentHash: contentHash(tweet.text),
        images: extractImages(tweet),
    };
}

/**
 * Normalize a thread (multiple tweets by same author) into single content.
 */
export function normalizeThread(thread: ThreadContext): NormalizedContent {
    const sorted = [...thread.tweets].sort(
        (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
    );

    const title = `@${thread.authorUsername}: Thread (${sorted.length} tweets)${thread.isComplete ? '' : ' [partial]'}`;
    const body = sorted.map((t, i) => `**${i + 1}.** ${t.text}`).join('\n\n');
    const allImages = sorted.flatMap(t => extractImages(t));

    return {
        url: `https://x.com/${thread.authorUsername}/status/${sorted[0].id}`,
        title,
        body,
        sourcePlatform: 'twitter',
        rawData: JSON.stringify(sorted),
        contentHash: contentHash(body),
        images: allImages,
    };
}

// ─── Fallback for basic/test input ───────────────────────────────────────────

function normalizeTwitterBasic(raw: RawContent): NormalizedContent {
    const data = raw.rawData as { text?: string; author?: string; images?: string[] };
    const author = data.author || 'unknown';
    const text = data.text || '';
    const title = `@${author}: ${truncate(text, 60)}`;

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

// ─── Helpers ─────────────────────────────────────────────────────────────────

function truncate(text: string, max: number): string {
    if (text.length <= max) return text;
    return text.slice(0, max) + '...';
}

function formatTweetBody(tweet: RawTweet): string {
    let body = tweet.text;

    // Append expanded URLs as footnotes
    if (tweet.urls.length > 0) {
        body += '\n\n---\n**Links:**\n';
        for (const u of tweet.urls) {
            body += `- ${u.expandedUrl}\n`;
        }
    }

    return body;
}

function extractImages(tweet: RawTweet): ImageRef[] {
    return tweet.mediaUrls.map(url => ({
        originalUrl: url,
        localPath: null,
        size: null,
        requiresAuth: false,
        status: 'pending' as const,
    }));
}

function findArticleUrl(tweet: RawTweet): string | null {
    for (const u of tweet.urls) {
        const expanded = u.expandedUrl;
        // Skip X/Twitter internal URLs
        if (expanded.includes('x.com/') || expanded.includes('twitter.com/')) continue;
        // Looks like an article URL
        if (expanded.startsWith('http')) return expanded;
    }
    return null;
}
