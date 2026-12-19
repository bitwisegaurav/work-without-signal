import { ActivityIndicator, Pressable, Switch, Text, View } from 'react-native';

import { colors } from '@/theme';
import { demo, states as s } from '../styles';

/** Below the list: "loading more" / "end of list", then the demo switch for simulating sync failures. */
export function ListFooter({ loadingMore, showEnd, simulate, onToggleSimulate }: { loadingMore: boolean; showEnd: boolean; simulate: boolean; onToggleSimulate: () => void }) {
  return (
    <View style={s.footer}>
      {loadingMore && (
        <View style={s.more} accessibilityLiveRegion="polite">
          <ActivityIndicator color={colors.brand} />
          <Text style={s.moreText}>Loading more…</Text>
        </View>
      )}
      {showEnd && <Text style={s.end}>You&apos;ve reached the end</Text>}
      <View style={demo.box}>
        <Text style={demo.tag}>Demo tools</Text>
        <Pressable
          onPress={onToggleSimulate}
          accessibilityRole="switch"
          accessibilityLabel="Simulate sync failure"
          accessibilityHint="Demo only. When on, every sync attempt fails so you can test retry."
          accessibilityState={{ checked: simulate }}
          style={demo.row}
        >
          <Text style={demo.text}>Simulate sync failure: {simulate ? 'ON' : 'OFF'}</Text>
          <Switch value={simulate} onValueChange={onToggleSimulate} trackColor={{ false: colors.line, true: colors.danger }} thumbColor={colors.surface} accessible={false} />
        </Pressable>
      </View>
    </View>
  );
}
