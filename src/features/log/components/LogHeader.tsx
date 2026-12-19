import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, space } from '@/theme';
import { header as s } from '../styles';

export function LogHeader({ onBack }: { onBack: () => void }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[s.bar, { paddingTop: insets.top + space.sm }]}>
      <Pressable onPress={onBack} accessibilityRole="button" accessibilityLabel="Back to today's visits" style={s.back} hitSlop={8}>
        <Ionicons name="chevron-back" size={28} color={colors.onBrand} />
      </Pressable>
      <Text style={s.title} accessibilityRole="header">
        Log a Visit
      </Text>
    </View>
  );
}
