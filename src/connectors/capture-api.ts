import Fastify from 'fastify';
import type { Db } from '../storage/db.js';
import { processContent } from '../pipeline/pipeline.js';
import type { RawContent } from '../pipeline/normalizer.js';

const TWEET_URL_PATTERN = /https?:\/\/(x\.com|twitter\.com)\/\w+\/status\/\d+/;

interface CaptureBody {
    url: string;
    category?: string;
}

/**
 * Create a Fastify HTTP server for the capture API.
 * Accepts tweet URLs (or any URL) and feeds them through the pipeline.
 *
 * POST /api/capture  { url, category? }
 * GET  /api/health
 */
export function createCaptureApi(db: Db, options?: { port?: number }) {
    const app = Fastify({ logger: false });
    const port = options?.port ?? 3847;

    // Health check
    app.get('/api/health', async () => {
        return { status: 'ok', timestamp: new Date().toISOString() };
    });

    // Capture endpoint
    app.post<{ Body: CaptureBody }>('/api/capture', async (request, reply) => {
        const { url, category } = request.body || {};

        if (!url || typeof url !== 'string') {
            return reply.status(400).send({ error: 'Missing or invalid "url" field' });
        }

        // Determine platform from URL
        const isTweet = TWEET_URL_PATTERN.test(url);
        const platform = isTweet ? 'twitter' : 'manual';

        const raw: RawContent = {
            platform: platform as RawContent['platform'],
            url,
            rawData: {
                title: `Captured: ${url}`,
                body: '',
                ...(isTweet && { text: '', author: '' }),
                ...(category && { suggestedCategory: category }),
            },
        };

        try {
            const result = await processContent(db, raw, { skipLlm: false });

            if (result.skipped) {
                return reply.status(200).send({
                    status: 'skipped',
                    reason: result.reason,
                    existingId: result.existingId,
                });
            }

            return reply.status(201).send({
                status: 'captured',
                contentId: result.content.id,
                category: result.categorization.categoryName,
                confidence: result.categorization.confidence,
                method: result.categorization.method,
                entities: result.entities.length,
            });
        } catch (error) {
            const msg = error instanceof Error ? error.message : 'Unknown error';
            return reply.status(500).send({ error: msg });
        }
    });

    return {
        app,
        start: async () => {
            await app.listen({ port, host: '0.0.0.0' });
            console.log(`🚀 Capture API listening on http://localhost:${port}`);
        },
        stop: async () => {
            await app.close();
        },
    };
}
