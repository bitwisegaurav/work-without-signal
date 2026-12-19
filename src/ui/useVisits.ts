import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';

import { listTodayVisits } from '@/data/visitRepo';
import type { Visit } from '@/domain/types';
import { subscribeSyncChanges, syncIfOnline } from '@/sync/syncService';

/** Today's visits; refreshes on focus, after sync changes, on foreground, and when the local day rolls over. */
export function useVisits() {
  const [visits, setVisits] = useState<Visit[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [now, setNow] = useState(() => new Date()); // drives the date label and the "today" filter
  const mounted = useRef(true);

  const refresh = useCallback(async () => {
    const current = new Date();
    try {
      const list = await listTodayVisits(current);
      if (mounted.current) {
        setNow(current);
        setVisits(list);
      }
    } finally {
      if (mounted.current) setLoaded(true);
    }
  }, []);

  useEffect(() => {
    mounted.current = true;
    const unsub = subscribeSyncChanges(() => void refresh());
    const app = AppState.addEventListener('change', (s) => s === 'active' && void refresh());
    // Wake just after local midnight so a screen left open switches to the new day.
    const nextMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1).getTime();
    const midnight = setTimeout(() => void refresh(), Math.max(nextMidnight - Date.now(), 0) + 1000);
    return () => {
      mounted.current = false;
      unsub();
      app.remove();
      clearTimeout(midnight);
    };
  }, [refresh, now]);

  useFocusEffect(
    useCallback(() => {
      void refresh();
    }, [refresh]),
  );

  // Never throws. Offline: nothing is posted and statuses stay as they are.
  const retry = useCallback(
    async (id?: string) => {
      await syncIfOnline(id);
      await refresh();
    },
    [refresh],
  );

  return { visits, loaded, now, refresh, retryAll: () => retry(), retryOne: retry };
}
