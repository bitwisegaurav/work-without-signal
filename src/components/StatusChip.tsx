import Ionicons from '@expo/vector-icons/Ionicons';
import { StyleSheet, Text, View } from 'react-native';

import type { SyncStatus } from '@/domain/types';
import { font, radius, space, STATUS_UI } from '@/theme';

/** Sync status pill: icon + text, never colour alone. `compact` = the short word, for use beside a row. */
export function StatusChip({ status, compact }: { status: SyncStatus; compact?: boolean }) {
  const s = STATUS_UI[status];
  return (
    <View style={[styles.chip, { backgroundColor: s.bg }]} accessible accessibilityLabel={s.label}>
      <Ionicons name={s.icon} size={compact ? 16 : 18} color={s.fg} />
      <Text style={[styles.text, { color: s.fg }]}>{compact ? s.short : s.label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.xs,
    alignSelf: 'flex-start',
    paddingHorizontal: space.md,
    paddingVertical: 6,
    borderRadius: radius.pill,
  },
  text: { fontSize: font.small, fontWeight: '700', flexShrink: 1 },
});
