import Ionicons from '@expo/vector-icons/Ionicons';
import { Image, Linking, Pressable, Text, View } from 'react-native';

import { Banner } from '@/components/Banner';
import { Button } from '@/components/Button';
import { colors } from '@/theme';
import { photo as s } from '../styles';

/** "Add shop photo" row; once a photo exists, a preview with Retake / Remove. Also shows camera problems. */
export function PhotoField({ uri, cameraDenied, error, onTake, onRemove }: { uri: string | null; cameraDenied: boolean; error: string | null; onTake: () => void; onRemove: () => void }) {
  return (
    <>
      {uri ? (
        <View style={{ gap: 8 }}>
          <Image source={{ uri }} style={s.thumb} accessibilityLabel="Photo of the shop front" />
          <View style={s.actions}>
            <View style={s.action}>
              <Button label="Retake" icon="camera" onPress={onTake} />
            </View>
            <View style={s.action}>
              <Button label="Remove" icon="trash" tone="danger" onPress={onRemove} hint="Removes the photo from this visit" />
            </View>
          </View>
        </View>
      ) : (
        <Pressable onPress={onTake} accessibilityRole="button" accessibilityLabel="Add shop photo" accessibilityHint="Opens the camera. Optional." style={s.row}>
          <View style={s.rowIcon}>
            <Ionicons name="camera" size={22} color={colors.brand} />
          </View>
          <Text style={s.rowText}>Add shop photo</Text>
          <Ionicons name="chevron-forward" size={22} color={colors.inkSoft} />
        </Pressable>
      )}
      {cameraDenied && (
        <Banner icon="information-circle" fg={colors.warn} bg={colors.warnBg} text="Camera access is off. The photo is optional – you can still save this visit without it.">
          <Button label="Open settings" icon="settings" onPress={() => void Linking.openSettings()} hint="Opens phone settings to allow camera access" />
        </Banner>
      )}
      {error && <Banner icon="information-circle" fg={colors.warn} bg={colors.warnBg} text={error} />}
    </>
  );
}
