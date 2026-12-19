import { randomUUID } from 'expo-crypto';
import { dateBounds, isSameLocalDay } from '../domain/dates';
import type { Outcome, SyncStatus, Visit, VisitFilter } from '../domain/types';
import { getDb } from './db';
import { deletePhoto } from './photo';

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

// --- Filtered, paginated listing ---

const STATUS_SQL = {
  waiting: "sync_status IN ('pending', 'syncing')",
  failed: "sync_status = 'failed'",
  synced: "sync_status = 'synced'",
} as const;

function whereClause(filter: VisitFilter, now: Date, withStatus: boolean) {
  const parts: string[] = [];
  const args: string[] = [];
  const { from, to } = dateBounds(filter.date, now);
  if (from && to) {
    parts.push('created_at >= ? AND created_at < ?');
    args.push(from, to);
  }
  if (filter.outcome !== 'all') {
    parts.push('outcome = ?');
    args.push(filter.outcome);
  }
  if (withStatus && filter.status !== 'all') parts.push(STATUS_SQL[filter.status]);
  return { sql: parts.length ? `WHERE ${parts.join(' AND ')}` : '', args };
}

/** One page of visits matching the filter, newest first. */
export async function queryVisits(
  filter: VisitFilter,
  { limit, offset = 0, now = new Date() }: { limit: number; offset?: number; now?: Date },
): Promise<Visit[]> {
  const db = await getDb();
  const { sql, args } = whereClause(filter, now, true);
  const rows = await db.getAllAsync<Row>(
    `SELECT * FROM visits ${sql} ORDER BY created_at DESC, rowid DESC LIMIT ? OFFSET ?`,
    [...args, limit, offset],
  );
  return rows.map(toVisit);
}

export interface VisitSummary {
  total: number;
  waiting: number;
  failed: number;
  synced: number;
}

/** Counts for the date + type filters (ignores the status filter, so the header shows the full picture). */
export async function summarizeVisits(filter: VisitFilter, now: Date = new Date()): Promise<VisitSummary> {
  const db = await getDb();
  const { sql, args } = whereClause(filter, now, false);
  const rows = await db.getAllAsync<{ sync_status: SyncStatus; n: number }>(
    `SELECT sync_status, COUNT(*) AS n FROM visits ${sql} GROUP BY sync_status`,
    args,
  );
  const count = (...s: SyncStatus[]) => rows.filter((r) => s.includes(r.sync_status)).reduce((a, r) => a + r.n, 0);
  return { total: count('pending', 'syncing', 'failed', 'synced'), waiting: count('pending', 'syncing'), failed: count('failed'), synced: count('synced') };
}

/** Deletes visits (and their photo files) from this phone. Returns how many rows were removed. */
export async function deleteVisits(ids: string[]): Promise<number> {
  if (ids.length === 0) return 0;
  const db = await getDb();
  const marks = ids.map(() => '?').join(', ');
  const photos = await db.getAllAsync<{ photo_uri: string | null }>(`SELECT photo_uri FROM visits WHERE id IN (${marks})`, ids);
  const res = (await db.runAsync(`DELETE FROM visits WHERE id IN (${marks})`, ids)) as { changes?: number };
  photos.forEach((p) => deletePhoto(p.photo_uri));
  return res.changes ?? ids.length;
}
