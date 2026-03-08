import Database from 'better-sqlite3';
import { drizzle, type BetterSQLite3Database } from 'drizzle-orm/better-sqlite3';
import { existsSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import * as schema from './schema.js';

const DEFAULT_DB_PATH = './data/brainiac.db';

/**
 * Create a SQLite connection with WAL mode and return the Drizzle ORM instance.
 * Creates the data directory if it doesn't exist.
 */
export function createDb(dbPath: string = DEFAULT_DB_PATH): { db: BetterSQLite3Database<typeof schema>; sqlite: Database.Database } {
  // Ensure directory exists
  const dir = dirname(dbPath);
  if (!mkdirSync(dir, { recursive: true }) && !existsSync(dir)) {
    throw new Error(`Failed to create database directory: ${dir}`);
  }

  const sqlite = new Database(dbPath);

  // Enable WAL mode for concurrent reads during writes
  sqlite.pragma('journal_mode = WAL');
  // Enable foreign key enforcement
  sqlite.pragma('foreign_keys = ON');

  const db = drizzle(sqlite, { schema });

  return { db, sqlite };
}

/**
 * Initialize the database — create all tables if they don't exist.
 * Uses Drizzle's schema to generate CREATE TABLE statements.
 */
export function initializeDb(sqlite: Database.Database): void {
  sqlite.exec(`
    CREATE TABLE IF NOT EXISTS categories (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL UNIQUE,
      description TEXT,
      active INTEGER NOT NULL DEFAULT 1,
      attention INTEGER NOT NULL DEFAULT 3,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS content (
      id TEXT PRIMARY KEY,
      url TEXT UNIQUE,
      content_hash TEXT,
      title TEXT,
      body TEXT,
      source_platform TEXT,
      category_id TEXT REFERENCES categories(id),
      status TEXT NOT NULL DEFAULT 'inbox',
      raw_data TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS sources (
      id TEXT PRIMARY KEY,
      platform TEXT NOT NULL UNIQUE,
      active INTEGER NOT NULL DEFAULT 1,
      last_sync_at TEXT,
      sync_cursor TEXT,
      status TEXT NOT NULL DEFAULT 'healthy',
      error_message TEXT,
      platform_config TEXT
    );

    CREATE TABLE IF NOT EXISTS links (
      id TEXT PRIMARY KEY,
      source_id TEXT NOT NULL REFERENCES content(id),
      target_id TEXT NOT NULL REFERENCES content(id),
      confidence REAL,
      link_type TEXT,
      created_by TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS config (
      key TEXT NOT NULL,
      value TEXT,
      source_id TEXT REFERENCES sources(id),
      updated_at TEXT NOT NULL
    );

    CREATE UNIQUE INDEX IF NOT EXISTS config_key_source_idx
      ON config(key, COALESCE(source_id, '__global__'));

    CREATE TABLE IF NOT EXISTS entities (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      type TEXT NOT NULL,
      created_at TEXT NOT NULL,
      UNIQUE(name, type)
    );

    CREATE TABLE IF NOT EXISTS content_entities (
      content_id TEXT NOT NULL REFERENCES content(id),
      entity_id TEXT NOT NULL REFERENCES entities(id),
      PRIMARY KEY (content_id, entity_id)
    );
  `);
}

export type Db = ReturnType<typeof createDb>['db'];

/**
 * Create an in-memory database for testing. Returns a properly-typed Drizzle instance.
 */
export function createTestDb(): { db: BetterSQLite3Database<typeof schema>; sqlite: Database.Database } {
  const sqlite = new Database(':memory:');
  sqlite.pragma('foreign_keys = ON');
  initializeDb(sqlite);
  const db = drizzle(sqlite, { schema });
  return { db, sqlite };
}

