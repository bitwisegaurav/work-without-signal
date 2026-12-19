import { useCallback, useEffect, useState } from 'react';

import { getSimulateFailure, setSimulateFailure } from '@/sync/mockApi';

/** The demo switch that makes every sync attempt fail. Persisted by the mock API. */
export function useSimulateFailure() {
  const [simulate, setSimulate] = useState(false);

  useEffect(() => {
    getSimulateFailure().then(setSimulate).catch(() => {});
  }, []);

  const toggle = useCallback(async () => {
    const next = !simulate;
    setSimulate(next);
    await setSimulateFailure(next);
  }, [simulate]);

  return { simulate, toggle };
}
