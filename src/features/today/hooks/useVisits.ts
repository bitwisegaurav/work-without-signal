import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';

import { deleteVisits, queryVisits, summarizeVisits, type VisitSummary } from '@/data/visitRepo';
import { DEFAULT_FILTER, type Visit, type VisitFilter } from '@/domain/types';
import { subscribeSyncChanges, syncIfOnline } from '@/sync/syncService';

export const PAGE_SIZE = 20;
const EMPTY: VisitSummary = { total: 0, waiting: 0, failed: 0, synced: 0 };

/**
 * Filtered, paginated visit list. Reloads on focus, after sync changes, on foreground and at local
 * midnight. Reloads keep the already-loaded length so the list doesn't jump back to page one.
 */
export function useVisits() {
  const [filter, setFilterState] = useState<VisitFilter>(DEFAULT_FILTER);
  const [visits, setVisits] = useState<Visit[]>([]);
  const [summary, setSummary] = useState<VisitSummary>(EMPTY);
  const [loading, setLoading] = useState(true); // first load or a filter change
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [now, setNow] = useState(() => new Date());
  const mounted = useRef(true);
  const token = useRef(0); // newest request wins; older responses are dropped
  const filterRef = useRef(filter);
  const loadedRef = useRef(0);

  const load = useCallback(async (opts: { keep?: boolean; filter?: VisitFilter } = {}) => {
    const mine = ++token.current;
    const f = opts.filter ?? filterRef.current;
    const current = new Date();
    const limit = opts.keep ? Math.max(loadedRef.current, PAGE_SIZE) : PAGE_SIZE;
    try {
      const [rows, sum] = await Promise.all([queryVisits(f, { limit: limit + 1, now: current }), summarizeVisits(f, current)]);
      if (!mounted.current || mine !== token.current) return;
      setNow(current);
      setHasMore(rows.length > limit); // one extra row tells us another page exists
      const page = rows.slice(0, limit);
      loadedRef.current = page.length;
      setVisits(page);
      setSummary(sum);
    } catch {
      // storage hiccup: keep showing what we have
    } finally {
      if (mounted.current && mine === token.current) {
        setLoading(false);
        setLoadingMore(false);
      }
    }
  }, []);

  const loadMore = useCallback(async () => {
    if (loading || loadingMore || !hasMore) return;
    const mine = token.current;
    setLoadingMore(true);
    try {
      const rows = await queryVisits(filterRef.current, { limit: PAGE_SIZE + 1, offset: loadedRef.current });
      if (!mounted.current || mine !== token.current) return;
      setHasMore(rows.length > PAGE_SIZE);
      setVisits((prev) => {
        const seen = new Set(prev.map((v) => v.id));
        const next = [...prev, ...rows.slice(0, PAGE_SIZE).filter((v) => !seen.has(v.id))];
        loadedRef.current = next.length;
        return next;
      });
    } catch {
      // keep what we have; the next scroll retries
    } finally {
      if (mounted.current) setLoadingMore(false);
    }
  }, [loading, loadingMore, hasMore]);

  const setFilter = useCallback(
    (f: VisitFilter) => {
      filterRef.current = f;
      setFilterState(f);
      setLoading(true);
      void load({ filter: f });
    },
    [load],
  );

  useEffect(() => {
    mounted.current = true;
    const reload = () => void load({ keep: true });
    const unsub = subscribeSyncChanges(reload);
    const app = AppState.addEventListener('change', (s) => s === 'active' && reload());
    // Wake just after local midnight so a screen left open switches to the new day.
    const nextMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1).getTime();
    const midnight = setTimeout(() => void load(), Math.max(nextMidnight - Date.now(), 0) + 1000);
    return () => {
      mounted.current = false;
      unsub();
      app.remove();
      clearTimeout(midnight);
    };
  }, [load, now]);

  useFocusEffect(
    useCallback(() => {
      void load({ keep: true });
    }, [load]),
  );

  // Pull to refresh: back to page one with the current filters.
  const refresh = useCallback(() => load(), [load]);

  // Never throws. Offline: nothing is posted and statuses stay as they are.
  const retry = useCallback(
    async (id?: string) => {
      await syncIfOnline(id);
      await load({ keep: true });
    },
    [load],
  );

  const remove = useCallback(
    async (ids: string[]) => {
      await deleteVisits(ids);
      await load({ keep: true });
    },
    [load],
  );

  return { visits, summary, filter, setFilter, loading, loadingMore, hasMore, loadMore, now, refresh, retryAll: () => retry(), retryOne: retry, remove };
}
