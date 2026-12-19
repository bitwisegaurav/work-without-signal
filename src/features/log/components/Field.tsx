import Ionicons from '@expo/vector-icons/Ionicons';
import type { ReactNode } from 'react';
import { type LayoutChangeEvent, Text, View } from 'react-native';

import { colors } from '@/theme';
import { field as s } from '../styles';

/** Label, input, and the field's own validation message right below it. */
export function Field({ label, error, onLayout, children }: { label: string; error?: string; onLayout?: (e: LayoutChangeEvent) => void; children: ReactNode }) {
  return (
    <View style={s.group} onLayout={onLayout}>
      <Text style={s.label}>{label}</Text>
      {children}
      {error ? (
        <View style={s.errorRow} accessibilityLiveRegion="polite">
          <Ionicons name="alert-circle" size={20} color={colors.danger} />
          <Text style={s.errorText}>{error}</Text>
        </View>
      ) : null}
    </View>
  );
}
