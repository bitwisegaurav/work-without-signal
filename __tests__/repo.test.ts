import { getDb, resetDbConnectionForTests } from '../src/data/db';
import {
  countVisits,
  createVisit,
  deleteVisits,
  getVisit,
  listRetryable,
  listTodayVisits,
  markFailed,
  markSynced,
  queryVisits,
  summarizeVisits,
} from '../src/data/visitRepo';

import { DEFAULT_FILTER, type Outcome, type SyncStatus, type VisitFilter } from '../src/domain/types';

const input = { shopName: '  Corner Store ', outcome: 'sale' as const, note: ' hi ', photoUri: null };

beforeEach(async () => {
  await resetDbConnectionForTests();
});

describe('visitRepo', () => {
  it('creates a pending visit with a uuid and trimmed fields', async () => {
    const v = await createVisit(input);
    expect(v.id).toMatch(/^[0-9a-f-]{36}$/);
    expect(v).toMatchObject({ shopName: 'Corner Store', note: 'hi', syncStatus: 'pending', syncedAt: null });
  });

  it('reads saved visits after storage is reinitialised', async () => {
    const a = await createVisit(input);
    await resetDbConnectionForTests(); // "app restart"
    expect(await countVisits()).toBe(1);
    expect(await getVisit(a.id)).toEqual(a);
    expect((await listTodayVisits()).map((v) => v.id)).toEqual([a.id]);
  });

  it('filters today by the local day, newest first', async () => {
    const a = await createVisit(input);
    await new Promise((r) => setTimeout(r, 5));
    const b = await createVisit({ ...input, shopName: 'Second' });
    expect((await listTodayVisits()).map((v) => v.id)).toEqual([b.id, a.id]);
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    expect(await listTodayVisits(tomorrow)).toEqual([]);
  });

  it('lists retryable visits oldest first and excludes synced ones', async () => {
    const a = await createVisit(input);
    await new Promise((r) => setTimeout(r, 5));
    const b = await createVisit(input);
    await markFailed(a.id, 'boom');
    expect((await listRetryable()).map((v) => v.id)).toEqual([a.id, b.id]);
    expect((await getVisit(a.id))?.lastError).toBe('boom');
    await markSynced(a.id);
    expect((await listRetryable()).map((v) => v.id)).toEqual([b.id]);
  });

  it('marks synced only once and never regresses a synced visit', async () => {
    const a = await createVisit(input);
    await markSynced(a.id);
    const first = (await getVisit(a.id))!.syncedAt;
    await new Promise((r) => setTimeout(r, 5));
    await markSynced(a.id);
    await markFailed(a.id, 'late');
    const after = (await getVisit(a.id))!;
    expect(after.syncedAt).toBe(first);
    expect(after.syncStatus).toBe('synced');
  });
});

// Inserts a visit at an exact local time, `daysAgo` days before today.
async function insertAt(daysAgo: number, hour: number, o: { outcome?: Outcome; status?: SyncStatus; photo?: string | null } = {}) {
  const d = new Date();
  const at = new Date(d.getFullYear(), d.getMonth(), d.getDate() - daysAgo, hour, 30).toISOString();
  const id = `v-${daysAgo}-${hour}-${o.outcome ?? 'sale'}-${o.status ?? 'pending'}`;
  const db = await getDb();
  await db.runAsync(
    `INSERT INTO visits (id, shop_name, outcome, note, photo_uri, created_at, sync_status) VALUES (?, ?, ?, '', ?, ?, ?)`,
    [id, `Shop ${id}`, o.outcome ?? 'sale', o.photo ?? null, at, o.status ?? 'pending'],
  );
  return id;
}
const ids = async (f: Partial<VisitFilter>, page = { limit: 50 }) =>
  (await queryVisits({ ...DEFAULT_FILTER, ...f }, page)).map((v) => v.id);

describe('filters', () => {
  it('filters by local date preset', async () => {
    const today = await insertAt(0, 9);
    const yesterday = await insertAt(1, 23);
    const threeAgo = await insertAt(3, 12);
    const tenAgo = await insertAt(10, 12);
    expect(await ids({ date: 'today' })).toEqual([today]);
    expect(await ids({ date: 'yesterday' })).toEqual([yesterday]);
    expect(await ids({ date: 'week' })).toEqual([today, yesterday, threeAgo]);
    expect(await ids({ date: 'all' })).toEqual([today, yesterday, threeAgo, tenAgo]);
  });

  it('filters by type and by sync status (waiting = pending + syncing)', async () => {
    const sale = await insertAt(0, 9, { outcome: 'sale', status: 'synced' });
    const closed = await insertAt(0, 10, { outcome: 'closed', status: 'failed' });
    const pending = await insertAt(0, 11, { outcome: 'closed', status: 'pending' });
    const syncing = await insertAt(0, 12, { outcome: 'sale', status: 'syncing' });
    expect(await ids({ outcome: 'closed' })).toEqual([pending, closed]);
    expect(await ids({ status: 'synced' })).toEqual([sale]);
    expect(await ids({ status: 'failed' })).toEqual([closed]);
    expect(await ids({ status: 'waiting' })).toEqual([syncing, pending]);
    expect(await ids({ outcome: 'sale', status: 'waiting' })).toEqual([syncing]);
  });

  it('summarises counts for date + type, ignoring the status filter', async () => {
    await insertAt(0, 9, { status: 'synced' });
    await insertAt(0, 10, { status: 'failed' });
    await insertAt(0, 11, { status: 'pending' });
    await insertAt(0, 12, { status: 'syncing' });
    await insertAt(2, 12, { status: 'synced' });
    expect(await summarizeVisits({ ...DEFAULT_FILTER, status: 'failed' })).toEqual({ total: 4, waiting: 2, failed: 1, synced: 1 });
    expect(await summarizeVisits({ ...DEFAULT_FILTER, date: 'all' })).toMatchObject({ total: 5, synced: 2 });
  });
});

describe('pagination', () => {
  it('pages newest-first without gaps or repeats', async () => {
    const all: string[] = [];
    for (let h = 1; h <= 5; h++) all.push(await insertAt(0, h));
    const newestFirst = [...all].reverse();
    const f = { ...DEFAULT_FILTER, date: 'all' as const };
    const p1 = (await queryVisits(f, { limit: 2, offset: 0 })).map((v) => v.id);
    const p2 = (await queryVisits(f, { limit: 2, offset: 2 })).map((v) => v.id);
    const p3 = (await queryVisits(f, { limit: 2, offset: 4 })).map((v) => v.id);
    expect([...p1, ...p2, ...p3]).toEqual(newestFirst);
    expect(p3).toHaveLength(1); // short page = end of list
    expect(await queryVisits(f, { limit: 2, offset: 6 })).toEqual([]);
  });
});

describe('deleteVisits', () => {
  const deleted = () => (globalThis as unknown as { mockDeletedFiles: string[] }).mockDeletedFiles;
  beforeEach(() => (deleted().length = 0));

  it('removes only the chosen visits and their own photo files', async () => {
    const a = await insertAt(0, 9, { photo: 'file:///docs/photos/a.jpg' });
    const b = await insertAt(0, 10, { photo: 'file:///elsewhere/b.jpg' }); // not ours: never touched
    const keep = await insertAt(0, 11, { photo: 'file:///docs/photos/keep.jpg' });
    expect(await deleteVisits([a, b])).toBe(2);
    expect(await getVisit(a)).toBeNull();
    expect(await getVisit(b)).toBeNull();
    expect(await getVisit(keep)).not.toBeNull();
    expect(deleted()).toEqual(['file:///docs/photos/a.jpg']);
  });

  it('does nothing for an empty selection', async () => {
    await insertAt(0, 9);
    expect(await deleteVisits([])).toBe(0);
    expect(await countVisits()).toBe(1);
  });
});
