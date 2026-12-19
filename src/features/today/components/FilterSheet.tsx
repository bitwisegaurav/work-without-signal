import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  DATE_LABELS,
  DEFAULT_FILTER,
  OUTCOME_LABELS,
  OUTCOMES,
  STATUS_FILTER_LABELS,
  type DatePreset,
  type Outcome,
  type StatusFilter,
  type VisitFilter,
} from '@/domain/types';
import { Button } from '@/components/Button';
import { colors, font, radius, space, touch } from '@/theme';

const DATES = Object.keys(DATE_LABELS) as DatePreset[];
const STATUSES = Object.keys(STATUS_FILTER_LABELS) as StatusFilter[];

/** Bottom sheet with the three filters. Choices apply immediately; "Done" just closes it. */
export function FilterSheet({
  visible,
  filter,
  onChange,
  onClose,
}: {
  visible: boolean;
  filter: VisitFilter;
  onChange: (f: VisitFilter) => void;
  onClose: () => void;
}) {
  const insets = useSafeAreaInsets();
  const isDefault = JSON.stringify(filter) === JSON.stringify(DEFAULT_FILTER);
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose} statusBarTranslucent>
      <Pressable style={styles.backdrop} onPress={onClose} accessibilityLabel="Close filters" accessibilityRole="button" />
      <View style={[styles.sheet, { paddingBottom: Math.max(insets.bottom, space.lg) }]} accessibilityViewIsModal>
        <View style={styles.handle} />
        <Text style={styles.title} accessibilityRole="header">
          Filter visits
        </Text>
        <ScrollView contentContainerStyle={styles.body}>
          <Group label="Date">
            {DATES.map((d) => (
              <Choice key={d} label={DATE_LABELS[d]} selected={filter.date === d} onPress={() => onChange({ ...filter, date: d })} />
            ))}
          </Group>
          <Group label="Type">
            <Choice label="All types" selected={filter.outcome === 'all'} onPress={() => onChange({ ...filter, outcome: 'all' })} />
            {OUTCOMES.map((o: Outcome) => (
              <Choice key={o} label={OUTCOME_LABELS[o]} selected={filter.outcome === o} onPress={() => onChange({ ...filter, outcome: o })} />
            ))}
          </Group>
          <Group label="Sync status">
            {STATUSES.map((s) => (
              <Choice
                key={s}
                label={s === 'all' ? 'Any status' : STATUS_FILTER_LABELS[s]}
                selected={filter.status === s}
                onPress={() => onChange({ ...filter, status: s })}
              />
            ))}
          </Group>
        </ScrollView>
        <View style={styles.actions}>
          <View style={styles.flex}>
            <Button label="Reset" onPress={() => onChange(DEFAULT_FILTER)} disabled={isDefault} hint="Back to today, all types, any status" />
          </View>
          <View style={styles.flex}>
            <Button primary label="Done" onPress={onClose} />
          </View>
        </View>
      </View>
    </Modal>
  );
}

function Group({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <View style={styles.group}>
      <Text style={styles.groupLabel}>{label}</Text>
      <View style={styles.chips} accessibilityRole="radiogroup">
        {children}
      </View>
    </View>
  );
}

function Choice({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityLabel={label}
      accessibilityState={{ selected, checked: selected }}
      style={[styles.chip, selected && styles.chipOn]}
    >
      <Text style={[styles.chipText, selected && styles.chipTextOn]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(16, 24, 40, 0.45)' },
  sheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.lg + 4,
    borderTopRightRadius: radius.lg + 4,
    paddingHorizontal: space.lg,
    paddingTop: space.sm,
    maxHeight: '88%',
  },
  handle: { alignSelf: 'center', width: 44, height: 5, borderRadius: 3, backgroundColor: colors.line, marginBottom: space.md },
  title: { fontSize: font.title, fontWeight: '800', color: colors.ink, marginBottom: space.sm },
  body: { gap: space.lg, paddingVertical: space.sm },
  group: { gap: space.sm },
  groupLabel: { fontSize: font.label, fontWeight: '700', color: colors.inkSoft },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  chip: {
    minHeight: touch.min - 4,
    paddingHorizontal: space.lg,
    justifyContent: 'center',
    borderRadius: radius.pill,
    borderWidth: 1.5,
    borderColor: colors.line,
    backgroundColor: colors.surface,
  },
  chipOn: { backgroundColor: colors.brandSoft, borderColor: colors.brand, borderWidth: 2 },
  chipText: { fontSize: font.body, fontWeight: '600', color: colors.ink },
  chipTextOn: { color: colors.brandDark, fontWeight: '800' },
  actions: { flexDirection: 'row', gap: space.md, paddingTop: space.md },
  flex: { flex: 1 },
});
