import * as Network from 'expo-network';
import { useEffect, useState } from 'react';

/** true / false once known; null while unknown. Updates live. */
export function useOnline(): boolean | null {
  const [online, setOnline] = useState<boolean | null>(null);
  useEffect(() => {
    let alive = true;
    const toOnline = (s: Network.NetworkState) => s.isConnected !== false && s.isInternetReachable !== false;
    Network.getNetworkStateAsync()
      .then((s) => alive && setOnline(toOnline(s)))
      .catch(() => {});
    const sub = Network.addNetworkStateListener((s) => setOnline(toOnline(s)));
    return () => {
      alive = false;
      sub.remove();
    };
  }, []);
  return online;
}
