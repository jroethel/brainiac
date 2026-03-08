/**
 * Step 2: Poll Twitter Bookmarks
 * Run: npx tsx scripts/twitter-poll.ts
 *
 * Loads saved cookies → navigates to bookmarks → captures tweets →
 * feeds them through the pipeline (categorize + extract entities + store)
 */
import { config } from 'dotenv';
config();

import { createDb, initializeDb } from '../src/storage/db.js';
import { seedCategories } from '../src/config/categories.js';
import { seedDefaults } from '../src/config/settings.js';
import { pollBookmarks } from '../src/connectors/twitter/poller.js';
import { reconstructThreads } from '../src/connectors/twitter/threads.js';
import { tweetToRawContent, normalizeThread } from '../src/connectors/twitter/normalizer.js';
import { processContent } from '../src/pipeline/pipeline.js';
import { generateId, now } from '../src/shared/utils.js';
import { sources } from '../src/storage/schema.js';
import { eq } from 'drizzle-orm';

async function main() {
    console.log('📡 Twitter Bookmark Poller\n');

    // Initialize DB
    const { db, sqlite } = createDb();
    initializeDb(sqlite);
    seedCategories(db);
    seedDefaults(db);

    // Ensure twitter source exists
    const existing = db.select().from(sources).where(eq(sources.platform, 'twitter')).get();
    if (!existing) {
        db.insert(sources).values({
            id: generateId(),
            platform: 'twitter',
            active: true,
            status: 'healthy',
        }).run();
    }

    // Poll bookmarks
    console.log('🔄 Polling bookmarks...');
    const result = await pollBookmarks(db, { maxTweets: 20 });

    if (result.authExpired) {
        console.log('❌ Auth expired. Run login again:');
        console.log('   npx tsx scripts/twitter-login.ts');
        sqlite.close();
        process.exit(1);
    }

    console.log(`📥 Fetched ${result.tweets.length} tweets\n`);

    if (result.tweets.length === 0) {
        console.log('No bookmarks found (or page did not load). Try running login again.');
        sqlite.close();
        return;
    }

    // Reconstruct threads
    const { threads, standalone } = reconstructThreads(result.tweets);
    console.log(`🧵 ${threads.length} threads, ${standalone.length} standalone tweets\n`);

    // Process standalone tweets through pipeline
    let processed = 0;
    let skipped = 0;

    for (const tweet of standalone) {
        const raw = tweetToRawContent(tweet);
        const pipelineResult = await processContent(db, raw, { skipLlm: false });
        if (pipelineResult.skipped) {
            skipped++;
        } else {
            processed++;
            console.log(`  ✅ @${tweet.authorUsername}: ${tweet.text.slice(0, 60)}...`);
            console.log(`     → ${pipelineResult.categorization.categoryName} (${pipelineResult.categorization.method})`);
        }
    }

    // Process threads
    for (const thread of threads) {
        const normalized = normalizeThread(thread);
        const raw = { platform: 'twitter' as const, url: normalized.url || undefined, rawData: JSON.parse(normalized.rawData) };
        const pipelineResult = await processContent(db, raw, { skipLlm: false });
        if (pipelineResult.skipped) {
            skipped++;
        } else {
            processed++;
            console.log(`  🧵 @${thread.authorUsername}: Thread (${thread.tweets.length} tweets)`);
            console.log(`     → ${pipelineResult.categorization.categoryName}`);
        }
    }

    console.log(`\n📊 Results: ${processed} captured, ${skipped} skipped (duplicates)`);
    sqlite.close();
}

main().catch(err => {
    console.error('❌ Poll failed:', err.message);
    process.exit(1);
});
