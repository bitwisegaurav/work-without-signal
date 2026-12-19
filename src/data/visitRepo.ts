import { randomUUID } from 'expo-crypto';
import { isSameLocalDay } from '../domain/dates';
import type { Outcome, SyncStatus, Visit } from '../domain/types';
import { getDb } from './db';

interface Row {
  id: string;
  shop_name: string;
  outcome: Outcome;
  note: string;
  photo_uri: string | null;
  created_at: string;
  sync_status: SyncStatus;
  last_error: string | null;
  synced_at: string | null;
}

const toVisit = (r: Row): Visit => ({
  id: r.id,
  shopName: r.shop_name,
  outcome: r.outcome,
  note: r.note,
  photoUri: r.photo_uri,
  createdAt: r.created_at,
  syncStatus: r.sync_status,
  lastError: r.last_error,
  syncedAt: r.synced_at,
});

export async function createVisit(input: {
  shopName: string;
  outcome: Outcome;
  note: string;
  photoUri: string | null;
}): Promise<Visit> {
  const db = await getDb();
  // The id is generated exactly once, here. Every later retry reuses it.
  const id = randomUUID();
  const createdAt = new Date().toISOString();
  await db.runAsync(
    `INSERT INTO visits (id, shop_name, outcome, note, photo_uri, created_at, sync_status)
     VALUES (?, ?, ?, ?, ?, ?, 'pending')`,
    [id, input.shopName.trim(), input.outcome, input.note.trim(), input.photoUri, createdAt],
  );
  return (await getVisit(id))!;
}

export async function getVisit(id: string): Promise<Visit | null> {
  const db = await getDb();
  const row = await db.getFirstAsync<Row>('SELECT * FROM visits WHERE id = ?', [id]);
  return row ? toVisit(row) : null;
}

/** Visits created on the local calendar day of `now`, newest first. */
export async function listTodayVisits(now: Date = new Date()): Promise<Visit[]> {
  const db = await getDb();
  const rows = await db.getAllAsync<Row>('SELECT * FROM visits ORDER BY created_at DESC');
  // Filtered in JS so "today" uses the device's local timezone, not SQLite's UTC.
  return rows.filter((r) => isSameLocalDay(r.created_at, now)).map(toVisit);
}

/** Everything not yet synced (a 'syncing' row is stale after a restart), oldest first. */
export async function listRetryable(): Promise<Visit[]> {
  const db = await getDb();
  const rows = await db.getAllAsync<Row>(
    "SELECT * FROM visits WHERE sync_status != 'synced' ORDER BY created_at ASC",
  );
  return rows.map(toVisit);
}

// A killed app can leave rows as 'syncing'; on launch nothing is in flight, so make them pending again.
export async function resetStaleSyncing(): Promise<void> {
  const db = await getDb();
  await db.runAsync("UPDATE visits SET sync_status = 'pending' WHERE sync_status = 'syncing'");
}

export async function markSyncing(id: string): Promise<void> {
  const db = await getDb();
  await db.runAsync("UPDATE visits SET sync_status = 'syncing' WHERE id = ? AND sync_status != 'synced'", [id]);
}

/** Only transitions a not-yet-synced row, so a visit is marked synced exactly once. */
export async function markSynced(id: string): Promise<void> {
  const db = await getDb();
  await db.runAsync(
    "UPDATE visits SET sync_status = 'synced', last_error = NULL, synced_at = ? WHERE id = ? AND sync_status != 'synced'",
    [new Date().toISOString(), id],
  );
}

export async function markFailed(id: string, error: string): Promise<void> {
  const db = await getDb();
  await db.runAsync("UPDATE visits SET sync_status = 'failed', last_error = ? WHERE id = ? AND sync_status != 'synced'", [error, id]);
}

export async function countVisits(): Promise<number> {
  const db = await getDb();
  const row = await db.getFirstAsync<{ n: number }>('SELECT COUNT(*) AS n FROM visits');
  return row?.n ?? 0;
}
