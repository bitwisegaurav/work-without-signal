import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';

import { getDb } from '@/data/db';
import { startAutoSync } from '@/sync/syncService';
import { colors } from '@/ui/theme';

export default function RootLayout() {
  useEffect(() => {
    // Open/create the database lazily at startup, then sync on launch / reconnect / foreground.
    void getDb().catch(() => {});
    return startAutoSync();
  }, []);

  return (
    <>
      <StatusBar style="light" />
      {/* Screens draw their own headers (large back target, safe-area aware). */}
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg } }} />
    </>
  );
}
