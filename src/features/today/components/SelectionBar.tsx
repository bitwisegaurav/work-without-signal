import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, Text, View } from 'react-native';

import { colors } from '@/theme';
import { header as s } from '../styles';

/** Replaces the header while visits are selected: cancel, count, select all. */
export function SelectionBar({ count, hasMore, onCancel, onSelectAll }: { count: number; hasMore: boolean; onCancel: () => void; onSelectAll: () => void }) {
  return (
    <View style={s.selectRow}>
      <Pressable onPress={onCancel} accessibilityRole="button" accessibilityLabel="Cancel selection" style={s.iconBtn} hitSlop={8}>
        <Ionicons name="close" size={26} color={colors.onBrand} />
      </Pressable>
      <Text style={s.selectTitle} accessibilityRole="header" accessibilityLiveRegion="polite">
        {count} selected
      </Text>
      <Pressable
        onPress={onSelectAll}
        accessibilityRole="button"
        accessibilityLabel={hasMore ? 'Select all loaded visits' : 'Select all visits'}
        style={s.selectAll}
      >
        <Text style={s.selectAllText}>{hasMore ? 'Select loaded' : 'Select all'}</Text>
      </Pressable>
    </View>
  );
}
