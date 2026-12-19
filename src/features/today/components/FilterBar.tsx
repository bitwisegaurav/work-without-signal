import Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps } from 'react';
import { Pressable, ScrollView, Text } from 'react-native';

import { DATE_LABELS, OUTCOME_LABELS, STATUS_FILTER_LABELS, type VisitFilter } from '@/domain/types';
import { colors } from '@/theme';
import { filters as s } from '../styles';

/** Three chips (date / type / status). Each opens the filter sheet; highlighted when changed from the default. */
export function FilterBar({ filter, onOpen }: { filter: VisitFilter; onOpen: () => void }) {
  const type = filter.outcome === 'all' ? 'All types' : OUTCOME_LABELS[filter.outcome];
  const status = filter.status === 'all' ? 'Any status' : STATUS_FILTER_LABELS[filter.status];
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={s.scroll} contentContainerStyle={s.row} keyboardShouldPersistTaps="handled">
      <Chip icon="calendar-outline" label={DATE_LABELS[filter.date]} a11y={`Date filter: ${DATE_LABELS[filter.date]}`} active={filter.date !== 'today'} onPress={onOpen} />
      <Chip icon="pricetag-outline" label={type} a11y={`Type filter: ${filter.outcome === 'all' ? 'all types' : type}`} active={filter.outcome !== 'all'} onPress={onOpen} />
      <Chip icon="sync-outline" label={status} a11y={`Sync status filter: ${filter.status === 'all' ? 'any' : status}`} active={filter.status !== 'all'} onPress={onOpen} />
    </ScrollView>
  );
}

function Chip({ icon, label, a11y, active, onPress }: { icon: ComponentProps<typeof Ionicons>['name']; label: string; a11y: string; active: boolean; onPress: () => void }) {
  const tint = active ? colors.brandDark : colors.inkSoft;
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={a11y} accessibilityHint="Opens the filter options" style={[s.chip, active && s.chipOn]}>
      <Ionicons name={icon} size={18} color={tint} />
      <Text style={[s.chipText, active && s.chipTextOn]}>{label}</Text>
      <Ionicons name="chevron-down" size={16} color={tint} />
    </Pressable>
  );
}
