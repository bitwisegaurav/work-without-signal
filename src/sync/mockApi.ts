import type { Visit } from '../domain/types';
import { getDb } from '../data/db';

// Simulated latency; zero under Jest so tests are fast and deterministic.
let latencyMs = process.env.JEST_WORKER_ID ? 0 : 400;
export function setMockLatency(ms: number): void {
  latencyMs = ms;
}

const FAIL_KEY = 'simulate_failure';

export async function getSimulateFailure(): Promise<boolean> {
  const db = await getDb();
  const row = await db.getFirstAsync<{ value: string }>('SELECT value FROM settings WHERE key = ?', [FAIL_KEY]);
  return row?.value === '1';
}

export async function setSimulateFailure(v: boolean): Promise<void> {
  const db = await getDb();
  await db.runAsync('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)', [FAIL_KEY, v ? '1' : '0']);
}

/**
 * Pretend server. Upserts by visit id, so re-sending the same visit never creates a second row.
 * Only id/shop/outcome/createdAt are stored: notes and photos stay on the device.
 */
export async function postVisit(v: Visit): Promise<{ ok: true; duplicate: boolean }> {
  if (latencyMs > 0) await new Promise((r) => setTimeout(r, latencyMs));
  if (await getSimulateFailure()) throw new Error('Simulated network failure');
  const db = await getDb();
  const res = await db.runAsync(
    'INSERT OR IGNORE INTO mock_remote (id, shop_name, outcome, created_at, received_at) VALUES (?, ?, ?, ?, ?)',
    [v.id, v.shopName, v.outcome, v.createdAt, new Date().toISOString()],
  );
  return { ok: true, duplicate: res.changes === 0 };
}

export async function countRemote(): Promise<number> {
  const db = await getDb();
  const row = await db.getFirstAsync<{ n: number }>('SELECT COUNT(*) AS n FROM mock_remote');
  return row?.n ?? 0;
}
