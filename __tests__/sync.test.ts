import { getDb, resetDbConnectionForTests } from '../src/data/db';
import { countVisits, createVisit, getVisit, listRetryable, markSyncing, resetStaleSyncing } from '../src/data/visitRepo';
import * as mockApi from '../src/sync/mockApi';
import { subscribeSyncChanges, syncIfOnline, syncPending } from '../src/sync/syncService';

const net = (globalThis as unknown as { mockNetwork: { isConnected: boolean } }).mockNetwork;
const make = (shopName = 'Corner Store') =>
  createVisit({ shopName, outcome: 'sale', note: 'private note', photoUri: 'file:///p.jpg' });

beforeEach(async () => {
  await resetDbConnectionForTests();
  jest.restoreAllMocks();
});

describe('sync', () => {
  it('saves offline as pending and attempts no post', async () => {
    net.isConnected = false;
    const spy = jest.spyOn(mockApi, 'postVisit');
    const v = await make();
    expect(await syncIfOnline()).toBeNull();
    expect(spy).not.toHaveBeenCalled();
    expect((await getVisit(v.id))?.syncStatus).toBe('pending');
    expect(await mockApi.countRemote()).toBe(0);
  });

  it('syncs successfully once online', async () => {
    const v = await make();
    expect(await syncIfOnline()).toEqual({ attempted: 1, synced: 1, failed: 0 });
    const after = (await getVisit(v.id))!;
    expect(after.syncStatus).toBe('synced');
    expect(after.syncedAt).not.toBeNull();
    expect(await mockApi.countRemote()).toBe(1);
    expect(await listRetryable()).toEqual([]);
  });

  it('keeps notes and photos on the device', async () => {
    await make();
    await syncPending();
    const row = await (await getDb()).getFirstAsync<Record<string, unknown>>('SELECT * FROM mock_remote');
    expect(Object.keys(row!).sort()).toEqual(['created_at', 'id', 'outcome', 'received_at', 'shop_name']);
  });

  it('marks failed on simulated failure, then recovers with the same id', async () => {
    const v = await make();
    await mockApi.setSimulateFailure(true);
    expect(await mockApi.getSimulateFailure()).toBe(true);
    expect(await syncPending()).toEqual({ attempted: 1, synced: 0, failed: 1 });
    const failed = (await getVisit(v.id))!;
    expect(failed).toMatchObject({ syncStatus: 'failed', lastError: 'Simulated network failure' });
    expect(await mockApi.countRemote()).toBe(0);

    await mockApi.setSimulateFailure(false);
    expect(await syncPending()).toEqual({ attempted: 1, synced: 1, failed: 0 });
    expect((await getVisit(v.id))?.syncStatus).toBe('synced');
    expect((await getVisit(v.id))?.lastError).toBeNull();
    expect(await mockApi.countRemote()).toBe(1);
  });

  it('persists the failure flag across storage reinit', async () => {
    await mockApi.setSimulateFailure(true);
    await resetDbConnectionForTests();
    expect(await mockApi.getSimulateFailure()).toBe(true);
  });

  it('does not duplicate when syncPending is called concurrently', async () => {
    await make();
    const spy = jest.spyOn(mockApi, 'postVisit');
    const results = await Promise.all([syncPending(), syncPending(), syncPending()]);
    expect(results[1]).toBe(results[0]);
    expect(spy).toHaveBeenCalledTimes(1);
    expect(await mockApi.countRemote()).toBe(1);
    expect(await countVisits()).toBe(1);
  });

  it('does not duplicate across repeated retries, and marks synced once', async () => {
    const v = await make();
    await mockApi.setSimulateFailure(true);
    await syncPending();
    await syncPending();
    await mockApi.setSimulateFailure(false);
    await syncPending();
    const syncedAt = (await getVisit(v.id))!.syncedAt;
    const spy = jest.spyOn(mockApi, 'postVisit');
    expect(await syncPending()).toEqual({ attempted: 0, synced: 0, failed: 0 });
    expect(spy).not.toHaveBeenCalled();
    expect((await getVisit(v.id))!.syncedAt).toBe(syncedAt);
    expect(await mockApi.countRemote()).toBe(1);
    expect(await countVisits()).toBe(1);
  });

  it('server upsert is idempotent by id (duplicate flagged, one row)', async () => {
    const v = await make();
    expect(await mockApi.postVisit(v)).toEqual({ ok: true, duplicate: false });
    expect(await mockApi.postVisit(v)).toEqual({ ok: true, duplicate: true });
    expect(await mockApi.countRemote()).toBe(1);
  });

  it('retries a stale "syncing" visit left by a killed app', async () => {
    const v = await make();
    await markSyncing(v.id);
    expect(await syncPending()).toMatchObject({ synced: 1 });
  });

  it('notifies subscribers on status changes and can unsubscribe', async () => {
    await make();
    const cb = jest.fn();
    const off = subscribeSyncChanges(cb);
    await syncPending();
    expect(cb).toHaveBeenCalled();
    off();
    cb.mockClear();
    await make('Another');
    await syncPending();
    expect(cb).not.toHaveBeenCalled();
  });
});

describe('retrying one visit', () => {
  it('retries only the chosen visit', async () => {
    const a = await make('Shop A');
    const b = await make('Shop B');
    await mockApi.setSimulateFailure(true);
    await syncPending();
    await mockApi.setSimulateFailure(false);
    expect(await syncIfOnline(a.id)).toEqual({ attempted: 1, synced: 1, failed: 0 });
    expect((await getVisit(a.id))?.syncStatus).toBe('synced');
    expect((await getVisit(b.id))?.syncStatus).toBe('failed');
    expect(await mockApi.countRemote()).toBe(1);
  });

  it('a retry while offline leaves a failed visit failed', async () => {
    const v = await make();
    await mockApi.setSimulateFailure(true);
    await syncPending();
    await mockApi.setSimulateFailure(false);
    net.isConnected = false;
    expect(await syncIfOnline(v.id)).toBeNull();
    expect((await getVisit(v.id))?.syncStatus).toBe('failed');
    expect(await mockApi.countRemote()).toBe(0);
  });
});

describe('overlapping retries', () => {
  it('a bulk retry started during a row retry still covers every visit', async () => {
    const a = await make('Shop A');
    const b = await make('Shop B');
    await mockApi.setSimulateFailure(true);
    await syncPending();
    await mockApi.setSimulateFailure(false);
    const [row, all] = await Promise.all([syncPending(a.id), syncPending()]);
    expect(row).toMatchObject({ attempted: 1, synced: 1 });
    expect(all).toMatchObject({ attempted: 1, synced: 1 }); // B; A was already done by the row run
    expect((await getVisit(b.id))?.syncStatus).toBe('synced');
    expect(await mockApi.countRemote()).toBe(2);
  });
});

describe('launch recovery', () => {
  it('turns stale syncing rows back into pending', async () => {
    const v = await createVisit({ shopName: 'Corner Mart', outcome: 'sale', note: '', photoUri: null });
    await markSyncing(v.id);
    await resetStaleSyncing();
    expect((await getVisit(v.id))?.syncStatus).toBe('pending');
  });
});
