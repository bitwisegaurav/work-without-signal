import Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps, ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { font, radius, space } from '@/theme';

/** Tinted notice (offline / failed / waiting / error). Optional children, e.g. an action button. */
export function Banner({
  icon,
  text,
  fg,
  bg,
  children,
}: {
  icon: ComponentProps<typeof Ionicons>['name'];
  text: string;
  fg: string;
  bg: string;
  children?: ReactNode;
}) {
  return (
    <View style={[styles.banner, { backgroundColor: bg }]} accessibilityRole="summary">
      <View style={styles.row}>
        <Ionicons name={icon} size={24} color={fg} />
        <Text style={[styles.text, { color: fg }]}>{text}</Text>
      </View>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  banner: { borderRadius: radius.md, padding: space.md, gap: space.sm },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  text: { fontSize: font.label, fontWeight: '600', flex: 1 },
});
