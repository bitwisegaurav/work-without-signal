import Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps, ReactNode } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import type { SyncStatus } from '@/domain/types';
import { colors, font, radius, space, STATUS_UI, touch } from './theme';

type IconName = ComponentProps<typeof Ionicons>['name'];

/** Big button. `primary` = filled brand (or red); otherwise white with an outline. */
export function Button({
  label,
  onPress,
  icon,
  primary,
  busy,
  disabled,
  hint,
  tone = 'action',
}: {
  label: string;
  onPress: () => void;
  icon?: IconName;
  primary?: boolean;
  busy?: boolean;
  disabled?: boolean;
  hint?: string;
  tone?: 'action' | 'danger';
}) {
  const accent = tone === 'danger' ? colors.danger : colors.brand;
  const bg = primary ? accent : colors.surface;
  const fg = primary ? colors.onBrand : accent;
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || busy}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={hint}
      accessibilityState={{ disabled: !!(disabled || busy), busy: !!busy }}
      style={({ pressed }) => [
        styles.btn,
        { minHeight: primary ? touch.primary : touch.min, backgroundColor: bg, borderColor: accent },
        pressed && { opacity: 0.8 },
        (disabled || busy) && { opacity: 0.6 },
      ]}
    >
      {busy ? <ActivityIndicator color={fg} /> : icon ? <Ionicons name={icon} size={22} color={fg} /> : null}
      <Text style={[styles.btnText, { color: fg }]}>{label}</Text>
    </Pressable>
  );
}

/** Sync status pill: icon + text, never colour alone. Compact = short word for use beside a row. */
export function StatusChip({ status, compact }: { status: SyncStatus; compact?: boolean }) {
  const s = STATUS_UI[status];
  return (
    <View style={[styles.chip, { backgroundColor: s.bg }]} accessible accessibilityLabel={s.label}>
      <Ionicons name={s.icon} size={compact ? 16 : 18} color={s.fg} />
      <Text style={[styles.chipText, { color: s.fg }]}>{compact ? s.short : s.label}</Text>
    </View>
  );
}

/** Tinted notice (offline / failed / pending / ok). */
export function Banner({
  icon,
  text,
  fg,
  bg,
  children,
}: {
  icon: IconName;
  text: string;
  fg: string;
  bg: string;
  children?: ReactNode;
}) {
  return (
    <View style={[styles.banner, { backgroundColor: bg }]} accessibilityRole="summary">
      <View style={styles.row}>
        <Ionicons name={icon} size={24} color={fg} />
        <Text style={[styles.bannerText, { color: fg }]}>{text}</Text>
      </View>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  btn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.sm,
    paddingHorizontal: space.lg,
    paddingVertical: space.sm,
    borderRadius: radius.md,
    borderWidth: 1.5,
  },
  btnText: { fontSize: font.body, fontWeight: '700', flexShrink: 1, textAlign: 'center' },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.xs,
    alignSelf: 'flex-start',
    paddingHorizontal: space.md,
    paddingVertical: 6,
    borderRadius: radius.pill,
  },
  chipText: { fontSize: font.small, fontWeight: '700', flexShrink: 1 },
  banner: { borderRadius: radius.md, padding: space.md, gap: space.sm },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  bannerText: { fontSize: font.label, fontWeight: '600', flex: 1 },
});
