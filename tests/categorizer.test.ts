import { describe, it, expect } from 'vitest';
import { categorizeContent, CATEGORY_KEYWORDS } from '../src/pipeline/categorizer.js';
import type { NormalizedContent } from '../src/pipeline/normalizer.js';

function makeContent(title: string, body: string): NormalizedContent {
    return {
        url: null,
        title,
        body,
        sourcePlatform: 'manual',
        rawData: '{}',
        contentHash: 'test-hash',
        images: [],
    };
}

describe('Categorizer', () => {
    describe('keyword matching (skipLlm=true)', () => {
        it('categorizes AI content by keywords', async () => {
            const content = makeContent(
                'Building an LLM Agent',
                'This article covers how to build an embedding-powered RAG agent using GPT and Claude for prompt engineering.'
            );
            const result = await categorizeContent(content, { skipLlm: true });
            expect(result.categoryName).toBe('ai-agentic');
            expect(result.method).toBe('keyword');
            expect(result.confidence).toBeGreaterThan(0);
        });

        it('categorizes investing content', async () => {
            const content = makeContent(
                'Portfolio Update',
                'Added more ETF positions to my portfolio. The stock market is looking bullish with strong dividend yields.'
            );
            const result = await categorizeContent(content, { skipLlm: true });
            expect(result.categoryName).toBe('investing');
            expect(result.method).toBe('keyword');
        });

        it('categorizes health content', async () => {
            const content = makeContent(
                'Workout Plan',
                'My new fitness routine focuses on sleep quality and nutrition. Added a lifting workout 3x per week.'
            );
            const result = await categorizeContent(content, { skipLlm: true });
            expect(result.categoryName).toBe('health');
            expect(result.method).toBe('keyword');
        });

        it('categorizes neurodivergence content', async () => {
            const content = makeContent(
                'ADHD Tips',
                'Managing ADHD with better executive function strategies. Understanding dopamine and hyperfocus patterns.'
            );
            const result = await categorizeContent(content, { skipLlm: true });
            expect(result.categoryName).toBe('neurodivergence');
            expect(result.method).toBe('keyword');
        });

        it('falls back to uncategorized for unknown content', async () => {
            const content = makeContent(
                'Random Thoughts',
                'Today I saw a beautiful sunset. The colors were amazing.'
            );
            const result = await categorizeContent(content, { skipLlm: true });
            expect(result.categoryName).toBe('uncategorized');
            expect(result.method).toBe('fallback');
            expect(result.confidence).toBe(0);
        });

        it('requires at least 2 keyword matches', async () => {
            const content = makeContent(
                'One Keyword',
                'This has only one mention of stock but nothing else investing related.'
            );
            const result = await categorizeContent(content, { skipLlm: true });
            // Single keyword match shouldn't be enough
            expect(result.method).toBe('fallback');
        });
    });

    describe('keyword definitions', () => {
        it('has keywords for all 8 categories', () => {
            expect(Object.keys(CATEGORY_KEYWORDS)).toHaveLength(8);
            expect(CATEGORY_KEYWORDS).toHaveProperty('career');
            expect(CATEGORY_KEYWORDS).toHaveProperty('ai-agentic');
            expect(CATEGORY_KEYWORDS).toHaveProperty('investing');
            expect(CATEGORY_KEYWORDS).toHaveProperty('ai-incomegen');
            expect(CATEGORY_KEYWORDS).toHaveProperty('philosophy');
            expect(CATEGORY_KEYWORDS).toHaveProperty('parenting');
            expect(CATEGORY_KEYWORDS).toHaveProperty('neurodivergence');
            expect(CATEGORY_KEYWORDS).toHaveProperty('health');
        });

        it('each category has at least 5 keywords', () => {
            for (const [category, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
                expect(keywords.length, `${category} should have >= 5 keywords`).toBeGreaterThanOrEqual(5);
            }
        });
    });
});
