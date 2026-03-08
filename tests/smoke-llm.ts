/**
 * Smoke test: verify z.ai LLM integration for categorization + entity extraction.
 * Run with: npx tsx tests/smoke-llm.ts
 */
import { config } from 'dotenv';
config();

import { createDb, initializeDb } from '../src/storage/db.js';
import { seedCategories } from '../src/config/categories.js';
import { processContent } from '../src/pipeline/pipeline.js';
import { getEntitiesForContent } from '../src/pipeline/entities.js';
import type { PipelineResult } from '../src/pipeline/pipeline.js';

async function main() {
    console.log('🧪 LLM Smoke Test\n');

    // Setup in-memory DB
    const { db, sqlite } = createDb(':memory:');
    initializeDb(sqlite);
    seedCategories(db);

    // Process a piece of content WITH LLM (no skipLlm, no skipEntities)
    const result = await processContent(db, {
        platform: 'manual',
        url: 'https://example.com/llm-smoke-test',
        rawData: {
            title: 'How Rick Rubin Uses Stoic Philosophy to Produce Music at Interscope Records',
            body: `Rick Rubin, the legendary music producer and co-founder of Def Jam Recordings, 
             applies stoic philosophy principles to his creative process. Working from his 
             studio at Shangri-La in Malibu, he emphasizes mindfulness and compound thinking. 
             His approach to producing artists like Johnny Cash and Jay-Z involves deep 
             listening and second-order thinking about what makes music resonate.`,
        },
    });

    if (result.skipped) {
        console.log('❌ Content was skipped (duplicate)');
        sqlite.close();
        process.exit(1);
    }

    const r = result as PipelineResult;

    console.log('✅ Pipeline processed successfully\n');
    console.log(`📂 Category: ${r.categorization.categoryName} (${r.categorization.method}, confidence: ${r.categorization.confidence})`);
    console.log(`\n🏷️  Entities (${r.entities.length}):`);
    for (const e of r.entities) {
        console.log(`   • ${e.type}: ${e.name}`);
    }

    // Verify entities were stored in DB
    const stored = getEntitiesForContent(db, r.content.id);
    console.log(`\n💾 Stored in DB: ${stored.length} entities linked to content`);

    sqlite.close();

    if (r.categorization.method === 'llm') {
        console.log('\n✅ LLM categorization working!');
    } else {
        console.log(`\n⚠️  LLM categorization fell through to ${r.categorization.method}`);
    }

    if (r.entities.length > 0) {
        console.log('✅ LLM entity extraction working!');
    } else {
        console.log('⚠️  No entities extracted — check LLM connection');
    }
}

main().catch(err => {
    console.error('❌ Smoke test failed:', err.message);
    process.exit(1);
});
