import Ionicons from '@expo/vector-icons/Ionicons';
import { Text, View } from 'react-native';

import { Button } from '@/components/Button';
import { colors } from '@/theme';
import { states as s } from '../styles';

/** Nothing to show: either a quiet day, or filters that match nothing. */
export function EmptyState({ filtered, onClearFilters }: { filtered: boolean; onClearFilters: () => void }) {
  return (
    <View style={s.empty}>
      <View style={s.emptyIcon}>
        <Ionicons name={filtered ? 'funnel-outline' : 'storefront-outline'} size={filtered ? 36 : 40} color={colors.brand} />
      </View>
      {filtered ? (
        <>
          <Text style={s.emptyTitle}>No visits match these filters</Text>
          <Button icon="close-circle-outline" label="Clear filters" onPress={onClearFilters} />
        </>
      ) : (
        <>
          <Text style={s.emptyTitle}>No visits yet today</Text>
          <Text style={s.emptyText}>
            Tap “Log visit” after you see a shop. It works without signal – everything is saved on this phone and sent
            automatically when you are back online.
          </Text>
        </>
      )}
    </View>
  );
}
