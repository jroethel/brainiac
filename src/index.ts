import { createDb, initializeDb } from './storage/db.js';
import { seedCategories, getAllCategories } from './config/categories.js';
import { seedConfig } from './config/settings.js';

/**
 * Brainiac — Personal Knowledge Pipeline
 *
 * Entry point: initializes database, seeds categories and config.
 */
function main() {
    console.log('🧠 Brainiac — initializing...\n');

    // 1. Create database connection
    const { db, sqlite } = createDb();
    console.log('  ✓ Database connection established (WAL mode)');

    // 2. Create tables
    initializeDb(sqlite);
    console.log('  ✓ Database tables initialized');

    // 3. Seed categories
    const categoriesInserted = seedCategories(db);
    if (categoriesInserted > 0) {
        console.log(`  ✓ Seeded ${categoriesInserted} categories`);
    } else {
        console.log('  ✓ Categories already seeded');
    }

    // 4. Seed default config
    const configInserted = seedConfig(db);
    if (configInserted > 0) {
        console.log(`  ✓ Seeded ${configInserted} config defaults`);
    } else {
        console.log('  ✓ Config defaults already seeded');
    }

    // 5. Summary
    const cats = getAllCategories(db);
    console.log(`\n📋 Categories (${cats.length}):`);
    for (const cat of cats) {
        const attention = cat.attention === 3 ? 'focus' : cat.attention === 2 ? 'aware' : 'background';
        const status = cat.active ? '●' : '○';
        console.log(`  ${status} ${cat.name} (${attention})`);
    }

    console.log('\n✅ Brainiac foundation ready.\n');

    // Close connection
    sqlite.close();
}

main();
