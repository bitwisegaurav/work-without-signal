import { AppState } from 'react-native';
import { addNetworkStateListener, getNetworkStateAsync } from 'expo-network';
import { listRetryable, markFailed, markSynced, markSyncing, resetStaleSyncing } from '../data/visitRepo';
import type { Visit } from '../domain/types';
import { isHttpApiConfigured, postVisit as httpPost } from './httpApi';
import { postVisit as mockPost } from './mockApi';

// Mock by default; the real API only when configured with non-placeholder env values.
const post = (v: Visit) => (isHttpApiConfigured ? httpPost(v) : mockPost(v));

type Result = { attempted: number; synced: number; failed: number };

const listeners = new Set<() => void>();
export function subscribeSyncChanges(cb: () => void): () => void {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}
const notify = () => listeners.forEach((cb) => cb());

// Runs are serialized, so a row retry can never swallow a bulk retry (or the other way round).
let tail: Promise<unknown> = Promise.resolve();
let bulk: Promise<Result> | null = null;

async function run(onlyId?: string): Promise<Result> {
  const result: Result = { attempted: 0, synced: 0, failed: 0 };
  const tried = new Set<string>();
  try {
    // Re-list until nothing new is left, so visits saved during a bulk run are not missed.
    for (;;) {
      const todo = (await listRetryable()).filter((v) => !tried.has(v.id) && (!onlyId || v.id === onlyId));
      if (todo.length === 0) break;
      for (const visit of todo) {
        tried.add(visit.id);
        result.attempted++;
        await markSyncing(visit.id);
        notify();
        try {
          await post(visit); // same visit.id every attempt => server upserts, never duplicates
          await markSynced(visit.id);
          result.synced++;
        } catch (e) {
          await markFailed(visit.id, e instanceof Error ? e.message : String(e));
          result.failed++;
        }
        notify();
      }
    }
  } catch {
    // storage problem: never throw to callers
  }
  return result;
}

function enqueue(onlyId?: string): Promise<Result> {
  const p = tail.then(() => run(onlyId));
  tail = p;
  return p;
}

/** Sends every unsynced visit, or just `onlyId`. Bulk callers share one run; runs never overlap, so nothing is posted twice. */
export function syncPending(onlyId?: string): Promise<Result> {
  if (onlyId) return enqueue(onlyId);
  if (!bulk) {
    bulk = enqueue().finally(() => {
      bulk = null;
    });
  }
  return bulk;
}

/** Syncs only when the device reports a connection; offline visits just stay pending. */
export async function syncIfOnline(onlyId?: string): Promise<Result | null> {
  try {
    const s = await getNetworkStateAsync();
    if (!s.isConnected || s.isInternetReachable === false) return null;
  } catch {
    return null;
  }
  return syncPending(onlyId);
}

/** Call once at app start. Syncs on launch, on network reconnect, and when the app returns to foreground. */
export function startAutoSync(): () => void {
  void resetStaleSyncing().then(() => syncIfOnline());
  const net = addNetworkStateListener((s) => {
    if (s.isConnected && s.isInternetReachable !== false) void syncPending();
  });
  const app = AppState.addEventListener('change', (state) => {
    if (state === 'active') void syncIfOnline();
  });
  return () => {
    net.remove();
    app.remove();
  };
}
