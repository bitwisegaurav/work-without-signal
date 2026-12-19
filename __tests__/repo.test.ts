import { resetDbConnectionForTests } from '../src/data/db';
import {
  countVisits,
  createVisit,
  getVisit,
  listRetryable,
  listTodayVisits,
  markFailed,
  markSynced,
} from '../src/data/visitRepo';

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
