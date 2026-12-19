import { openDatabaseAsync, type SQLiteDatabase } from 'expo-sqlite';

let dbPromise: Promise<SQLiteDatabase> | null = null;

async function open(): Promise<SQLiteDatabase> {
  const db = await openDatabaseAsync('visits.db');
  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS visits (
      id TEXT PRIMARY KEY NOT NULL,
      shop_name TEXT NOT NULL,
      outcome TEXT NOT NULL,
      note TEXT NOT NULL,
      photo_uri TEXT,
      created_at TEXT NOT NULL,
      sync_status TEXT NOT NULL,
      last_error TEXT,
      synced_at TEXT
    );
    CREATE TABLE IF NOT EXISTS mock_remote (
      id TEXT PRIMARY KEY NOT NULL,
      shop_name TEXT NOT NULL,
      outcome TEXT NOT NULL,
      created_at TEXT NOT NULL,
      received_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY NOT NULL,
      value TEXT NOT NULL
    );
  `);
  return db;
}

/** Opens the database once (cached) and creates tables idempotently. */
export function getDb(): Promise<SQLiteDatabase> {
  if (!dbPromise) {
    dbPromise = open().catch((e) => {
      dbPromise = null; // allow retry after a failed open
      throw e;
    });
  }
  return dbPromise;
}

/** Drops the cached handle so tests can simulate an app restart. */
export async function resetDbConnectionForTests(): Promise<void> {
  const p = dbPromise;
  dbPromise = null;
  if (p) await (await p).closeAsync().catch(() => {});
}
