import Ionicons from '@expo/vector-icons/Ionicons';
import { Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/Button';
import { colors } from '@/theme';
import { screen, saved as s } from '../styles';

/** Shown after the visit is safely on the phone. Never claims "synced". */
export function SavedView({ onBack }: { onBack: () => void }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[screen.root, s.root, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      <View style={s.badge}>
        <Ionicons name="checkmark" size={64} color={colors.ok} />
      </View>
      <Text style={s.title} accessibilityRole="header">
        Saved on this phone
      </Text>
      <Text style={s.help}>It will be sent automatically when you have signal.</Text>
      <View style={s.button}>
        <Button primary label="Back to today's visits" onPress={onBack} />
      </View>
    </View>
  );
}
