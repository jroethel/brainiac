import { describe, it, expect } from 'vitest';
import { normalizeTwitterEnhanced, normalizeThread } from '../src/connectors/twitter/normalizer.js';
import { reconstructThreads } from '../src/connectors/twitter/threads.js';
import { parseBookmarkResponse, extractCursor } from '../src/connectors/twitter/parser.js';
import { extractTweetUrls } from '../src/connectors/twitter/dm-poller.js';
import type { RawTweet } from '../src/connectors/twitter/types.js';
import type { RawContent } from '../src/pipeline/normalizer.js';

function makeTweet(overrides: Partial<RawTweet> = {}): RawTweet {
    return {
        id: '123456789',
        text: 'This is a test tweet about AI agents',
        authorId: '111',
        authorUsername: 'testuser',
        authorDisplayName: 'Test User',
        conversationId: 'conv_001',
        createdAt: '2026-03-07T12:00:00Z',
        mediaUrls: [],
        urls: [],
        ...overrides,
    };
}

function tweetToRaw(tweet: RawTweet): RawContent {
    return {
        platform: 'twitter',
        url: `https://x.com/${tweet.authorUsername}/status/${tweet.id}`,
        rawData: tweet as unknown as Record<string, unknown>,
    };
}

describe('Twitter Normalizer', () => {
    it('normalizes a single tweet', () => {
        const tweet = makeTweet();
        const result = normalizeTwitterEnhanced(tweetToRaw(tweet));
        expect(result.title).toContain('@testuser');
        expect(result.body).toContain('AI agents');
        expect(result.sourcePlatform).toBe('twitter');
    });

    it('normalizes a quote tweet', () => {
        const tweet = makeTweet({
            text: 'Great insight here',
            referencedTweets: [{
                type: 'quoted',
                id: '999',
                authorUsername: 'original_author',
                text: 'Original thought about compounding',
            }],
        });
        const result = normalizeTwitterEnhanced(tweetToRaw(tweet));
        expect(result.title).toContain('quoting @original_author');
        expect(result.body).toContain('Great insight here');
        expect(result.body).toContain('Original thought about compounding');
    });

    it('normalizes a retweet with recommender signal', () => {
        const tweet = makeTweet({
            authorUsername: 'recommender_user',
            text: 'Original article text',
            referencedTweets: [{
                type: 'retweeted',
                id: '888',
                authorUsername: 'article_author',
                text: 'Original article text',
            }],
        });
        const result = normalizeTwitterEnhanced(tweetToRaw(tweet));
        expect(result.title).toContain('RT @article_author');
        expect(result.title).toContain('via @recommender_user');
        expect(result.body).toContain('Recommender: @recommender_user');
    });

    it('normalizes tweet with article link', () => {
        const tweet = makeTweet({
            text: 'Check out this article',
            urls: [{
                shortUrl: 'https://t.co/abc',
                expandedUrl: 'https://example.com/great-article',
            }],
        });
        const result = normalizeTwitterEnhanced(tweetToRaw(tweet));
        expect(result.url).toBe('https://example.com/great-article');
        expect(result.body).toContain('Linked article');
    });

    it('ignores x.com URLs as article links', () => {
        const tweet = makeTweet({
            urls: [{
                shortUrl: 'https://t.co/xyz',
                expandedUrl: 'https://x.com/user/status/456',
            }],
        });
        const result = normalizeTwitterEnhanced(tweetToRaw(tweet));
        // Should not treat x.com link as article
        expect(result.url).not.toBe('https://x.com/user/status/456');
    });

    it('extracts images from tweet media', () => {
        const tweet = makeTweet({
            mediaUrls: ['https://pbs.twimg.com/media/photo1.jpg'],
        });
        const result = normalizeTwitterEnhanced(tweetToRaw(tweet));
        expect(result.images).toHaveLength(1);
        expect(result.images[0].originalUrl).toContain('photo1.jpg');
    });

    it('falls back gracefully for basic test data', () => {
        const raw: RawContent = {
            platform: 'twitter',
            rawData: { text: 'Simple tweet', author: 'basic_user' },
        };
        const result = normalizeTwitterEnhanced(raw);
        expect(result.title).toContain('@basic_user');
        expect(result.body).toBe('Simple tweet');
    });
});

describe('Thread Reconstruction', () => {
    it('groups tweets by conversation_id and author', () => {
        const tweets = [
            makeTweet({ id: '1', conversationId: 'thread_1', authorId: 'a', createdAt: '2026-03-07T12:00:00Z' }),
            makeTweet({ id: '2', conversationId: 'thread_1', authorId: 'a', createdAt: '2026-03-07T12:01:00Z' }),
            makeTweet({ id: '3', conversationId: 'thread_1', authorId: 'a', createdAt: '2026-03-07T12:02:00Z' }),
            makeTweet({ id: '4', conversationId: 'single_1', authorId: 'b' }),
        ];

        const { threads, standalone } = reconstructThreads(tweets);
        expect(threads).toHaveLength(1);
        expect(threads[0].tweets).toHaveLength(3);
        expect(standalone).toHaveLength(1);
        expect(standalone[0].id).toBe('4');
    });

    it('orders thread tweets by creation date', () => {
        const tweets = [
            makeTweet({ id: '3', conversationId: 't', authorId: 'a', createdAt: '2026-03-07T12:02:00Z' }),
            makeTweet({ id: '1', conversationId: 't', authorId: 'a', createdAt: '2026-03-07T12:00:00Z' }),
            makeTweet({ id: '2', conversationId: 't', authorId: 'a', createdAt: '2026-03-07T12:01:00Z' }),
        ];

        const { threads } = reconstructThreads(tweets);
        expect(threads[0].tweets.map(t => t.id)).toEqual(['1', '2', '3']);
    });

    it('does not group multi-author conversations as threads', () => {
        const tweets = [
            makeTweet({ id: '1', conversationId: 'conv', authorId: 'a' }),
            makeTweet({ id: '2', conversationId: 'conv', authorId: 'b' }),
        ];

        const { threads, standalone } = reconstructThreads(tweets);
        expect(threads).toHaveLength(0);
        expect(standalone).toHaveLength(2);
    });

    it('marks partial threads when depth limit is hit', () => {
        // Create 30 tweets (exceeds 25 limit)
        const tweets = Array.from({ length: 30 }, (_, i) =>
            makeTweet({
                id: String(i),
                conversationId: 'long_thread',
                authorId: 'a',
                createdAt: new Date(2026, 2, 7, 12, i).toISOString(),
            })
        );

        const { threads } = reconstructThreads(tweets);
        expect(threads).toHaveLength(1);
        expect(threads[0].tweets).toHaveLength(25);
        expect(threads[0].isComplete).toBe(false);
    });
});

describe('Thread Normalization', () => {
    it('normalizes a thread into single content', () => {
        const thread = {
            conversationId: 'thread_1',
            authorId: 'a',
            authorUsername: 'threadauthor',
            tweets: [
                makeTweet({ id: '1', text: 'First tweet', createdAt: '2026-03-07T12:00:00Z' }),
                makeTweet({ id: '2', text: 'Second tweet', createdAt: '2026-03-07T12:01:00Z' }),
            ],
            isComplete: true,
        };

        const result = normalizeThread(thread);
        expect(result.title).toContain('Thread (2 tweets)');
        expect(result.body).toContain('First tweet');
        expect(result.body).toContain('Second tweet');
    });

    it('marks partial threads in title', () => {
        const thread = {
            conversationId: 'thread_1',
            authorId: 'a',
            authorUsername: 'author',
            tweets: [makeTweet(), makeTweet({ id: '2' })],
            isComplete: false,
        };

        const result = normalizeThread(thread);
        expect(result.title).toContain('[partial]');
    });
});

describe('DM URL Extraction', () => {
    it('extracts tweet URLs from message', () => {
        const urls = extractTweetUrls('Check this out https://x.com/user/status/123 and https://twitter.com/other/status/456');
        expect(urls).toHaveLength(2);
        expect(urls[0]).toBe('https://x.com/user/status/123');
        expect(urls[1]).toBe('https://twitter.com/other/status/456');
    });

    it('returns empty for no URLs', () => {
        expect(extractTweetUrls('Just a regular message')).toHaveLength(0);
    });
});
