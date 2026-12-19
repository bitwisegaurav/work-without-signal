import Ionicons from '@expo/vector-icons/Ionicons';
import { Modal, StyleSheet, Text, View } from 'react-native';

import { colors, font, radius, shadowRaised, space } from '@/theme';
import { Button } from './Button';

/** Centered confirmation popup for destructive actions. */
export function ConfirmDialog({
  visible,
  title,
  message,
  confirmLabel,
  busy,
  error,
  onConfirm,
  onCancel,
}: {
  visible: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  busy?: boolean;
  error?: string | null;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={busy ? undefined : onCancel} statusBarTranslucent>
      <View style={styles.backdrop}>
        <View style={styles.card} accessibilityViewIsModal accessibilityRole="alert">
          <View style={styles.icon}>
            <Ionicons name="trash" size={28} color={colors.danger} />
          </View>
          <Text style={styles.title} accessibilityRole="header">
            {title}
          </Text>
          <Text style={styles.message}>{message}</Text>
          {error ? <Text style={styles.error}>{error}</Text> : null}
          <View style={styles.actions}>
            <Button label="Cancel" onPress={onCancel} disabled={busy} />
            <Button primary tone="danger" icon="trash" label={confirmLabel} onPress={onConfirm} busy={busy} />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(16, 24, 40, 0.5)', alignItems: 'center', justifyContent: 'center', padding: space.xl },
  card: { alignSelf: 'stretch', backgroundColor: colors.surface, borderRadius: radius.lg + 4, padding: space.xl, gap: space.md, ...shadowRaised },
  icon: { width: 56, height: 56, borderRadius: 28, backgroundColor: colors.dangerBg, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: font.title, fontWeight: '800', color: colors.ink },
  message: { fontSize: font.body, lineHeight: 24, color: colors.inkSoft },
  error: { fontSize: font.label, fontWeight: '700', color: colors.danger },
  actions: { gap: space.sm, marginTop: space.sm },
});
