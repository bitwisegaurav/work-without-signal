import { useCallback, useEffect, useMemo, useState } from 'react';
import { BackHandler } from 'react-native';

import type { Visit } from '@/domain/types';

/** Multi-select over the visible visits. Selection mode is simply "something is selected". */
export function useSelection(visits: Visit[]) {
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const selecting = selected.size > 0;

  const toggle = useCallback((id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (!next.delete(id)) next.add(id);
      return next;
    });
  }, []);
  const clear = useCallback(() => setSelected(new Set()), []);
  const selectAll = useCallback(() => setSelected(new Set(visits.map((v) => v.id))), [visits]);
  const selectedVisits = useMemo(() => visits.filter((v) => selected.has(v.id)), [visits, selected]);

  // Android back button leaves selection mode first.
  useEffect(() => {
    if (!selecting) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      clear();
      return true;
    });
    return () => sub.remove();
  }, [selecting, clear]);

  return { selected, selectedVisits, selecting, toggle, clear, selectAll };
}
