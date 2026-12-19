import Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';

import { colors, font, radius, space, touch } from '@/theme';

type IconName = ComponentProps<typeof Ionicons>['name'];

/** Big button. `primary` = filled brand (or red for danger); otherwise white with an outline. */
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
  const danger = tone === 'danger';
  const accent = danger ? colors.danger : colors.brand;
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
      <Text style={[styles.text, { color: fg }]}>{label}</Text>
    </Pressable>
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
  text: { fontSize: font.body, fontWeight: '700', flexShrink: 1, textAlign: 'center' },
});
