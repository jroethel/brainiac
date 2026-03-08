import { describe, it, expect } from 'vitest';
import { normalizeContent, type RawContent } from '../src/pipeline/normalizer.js';

describe('Normalizer', () => {
    describe('manual platform', () => {
        it('normalizes manual content', () => {
            const raw: RawContent = {
                platform: 'manual',
                url: 'https://example.com/article',
                rawData: { title: 'Test Article', body: 'This is the body content.' },
            };

            const result = normalizeContent(raw);
            expect(result.title).toBe('Test Article');
            expect(result.body).toBe('This is the body content.');
            expect(result.url).toBe('https://example.com/article');
            expect(result.sourcePlatform).toBe('manual');
            expect(result.contentHash).toBeTruthy();
            expect(result.rawData).toBe(JSON.stringify(raw.rawData));
        });

        it('handles missing title', () => {
            const raw: RawContent = {
                platform: 'manual',
                rawData: { body: 'Just a body' },
            };

            const result = normalizeContent(raw);
            expect(result.title).toBe('Untitled');
            expect(result.url).toBeNull();
        });

        it('extracts image references', () => {
            const raw: RawContent = {
                platform: 'manual',
                rawData: {
                    title: 'With images',
                    body: 'Content',
                    images: ['https://img.example.com/photo.jpg'],
                },
            };

            const result = normalizeContent(raw);
            expect(result.images).toHaveLength(1);
            expect(result.images[0].originalUrl).toBe('https://img.example.com/photo.jpg');
            expect(result.images[0].status).toBe('pending');
            expect(result.images[0].localPath).toBeNull();
        });
    });

    describe('twitter platform', () => {
        it('normalizes tweet data', () => {
            const raw: RawContent = {
                platform: 'twitter',
                url: 'https://x.com/user/status/123',
                rawData: { text: 'This is a tweet about AI agents', author: 'pmarca' },
            };

            const result = normalizeContent(raw);
            expect(result.title).toContain('@pmarca');
            expect(result.body).toBe('This is a tweet about AI agents');
            expect(result.sourcePlatform).toBe('twitter');
        });

        it('truncates long tweet titles', () => {
            const longText = 'A'.repeat(100);
            const raw: RawContent = {
                platform: 'twitter',
                rawData: { text: longText, author: 'user' },
            };

            const result = normalizeContent(raw);
            expect(result.title.length).toBeLessThan(80);
            expect(result.title).toContain('...');
        });
    });

    describe('reddit platform', () => {
        it('normalizes reddit post', () => {
            const raw: RawContent = {
                platform: 'reddit',
                url: 'https://reddit.com/r/test/post/123',
                rawData: { title: 'My Post', selftext: 'Post body text', subreddit: 'programming' },
            };

            const result = normalizeContent(raw);
            expect(result.title).toContain('My Post');
            expect(result.title).toContain('r/programming');
            expect(result.body).toBe('Post body text');
        });
    });

    describe('youtube platform', () => {
        it('normalizes youtube data', () => {
            const raw: RawContent = {
                platform: 'youtube',
                url: 'https://youtube.com/watch?v=abc',
                rawData: { title: 'Great Video', transcript: 'Video words here', channel: 'TechChannel' },
            };

            const result = normalizeContent(raw);
            expect(result.title).toContain('Great Video');
            expect(result.title).toContain('TechChannel');
            expect(result.body).toBe('Video words here');
        });
    });

    describe('unknown platform', () => {
        it('throws for unregistered platform', () => {
            const raw = { platform: 'tiktok' as any, rawData: {} };
            expect(() => normalizeContent(raw)).toThrow('No normalizer for platform');
        });
    });

    describe('content hashing', () => {
        it('same body produces same hash', () => {
            const raw1: RawContent = {
                platform: 'manual',
                url: 'https://a.com',
                rawData: { body: 'Identical content' },
            };
            const raw2: RawContent = {
                platform: 'manual',
                url: 'https://b.com',
                rawData: { body: 'Identical content' },
            };

            expect(normalizeContent(raw1).contentHash).toBe(normalizeContent(raw2).contentHash);
        });

        it('different body produces different hash', () => {
            const raw1: RawContent = {
                platform: 'manual',
                rawData: { body: 'Content A' },
            };
            const raw2: RawContent = {
                platform: 'manual',
                rawData: { body: 'Content B' },
            };

            expect(normalizeContent(raw1).contentHash).not.toBe(normalizeContent(raw2).contentHash);
        });
    });
});
