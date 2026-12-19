import Ionicons from '@expo/vector-icons/Ionicons';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  KeyboardAvoidingView,
  Image,
  Linking,
  type LayoutChangeEvent,
  type ScrollViewInstance,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { createVisit } from '@/data/visitRepo';
import { persistPhoto } from '@/data/photo';
import { OUTCOMES, OUTCOME_LABELS, type Outcome } from '@/domain/types';
import { validateVisit, type FieldErrors, type VisitInput } from '@/domain/validation';
import { syncIfOnline } from '@/sync/syncService';
import { Banner, Button } from '@/ui/components';
import { colors, font, OUTCOME_ICON, radius, shadow, shadowRaised, space, touch } from '@/ui/theme';

const NOTE_MAX = 500;

export default function LogVisitScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [shopName, setShopName] = useState('');
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const [note, setNote] = useState('');
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [cameraDenied, setCameraDenied] = useState(false);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [focused, setFocused] = useState<'shop' | 'note' | null>(null);
  const submitting = useRef(false); // synchronous guard against double taps
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const scrollRef = useRef<ScrollViewInstance>(null);
  const fieldY = useRef<Partial<Record<keyof FieldErrors, number>>>({}); // where each field sits in the form

  useEffect(() => () => clearTimeout(timer.current), []);

  // Once a field is showing an error, re-check it as the user edits so the message clears when fixed.
  const recheck = (next: VisitInput) =>
    setErrors((shown) => {
      const now = validateVisit(next);
      return Object.fromEntries(Object.entries(now).filter(([k]) => k in shown)) as FieldErrors;
    });

  const goBack = () => (router.canGoBack() ? router.back() : router.replace('/'));

  async function takePhoto() {
    setPhotoError(null);
    try {
      const perm = await ImagePicker.requestCameraPermissionsAsync();
      if (!perm.granted) {
        setCameraDenied(true);
        return;
      }
      setCameraDenied(false);
      const res = await ImagePicker.launchCameraAsync({ mediaTypes: ['images'], quality: 0.7 });
      if (res.canceled || !res.assets?.[0]) return; // user backed out: nothing to report
      setPhotoUri(res.assets[0].uri);
    } catch {
      setPhotoError('Could not open the camera. The photo is optional – you can still save the visit.');
    }
  }

  async function save() {
    if (submitting.current) return;
    const found = validateVisit({ shopName, outcome, note });
    setErrors(found);
    const messages = Object.values(found);
    if (messages.length > 0) {
      AccessibilityInfo.announceForAccessibility(`Cannot save. ${messages.join('. ')}`);
      const first = (['shopName', 'outcome', 'note'] as const).find((k) => found[k]);
      if (first) scrollRef.current?.scrollTo({ y: Math.max((fieldY.current[first] ?? 0) - space.lg, 0), animated: true });
      return; // inputs are kept as typed
    }
    submitting.current = true;
    setSaving(true);
    setSaveError(null);
    try {
      // Copy the photo to durable storage first so it survives an app restart.
      const durable = photoUri ? await persistPhoto(photoUri) : null;
      await createVisit({ shopName, outcome: outcome as Outcome, note, photoUri: durable });
      setSaved(true);
      AccessibilityInfo.announceForAccessibility('Visit saved on this phone');
      void syncIfOnline(); // background; stays pending while offline; never blocks the success state
      timer.current = setTimeout(goBack, 1500);
    } catch {
      submitting.current = false;
      setSaveError('Could not save this visit on the phone. Your entries are still here – try again.');
    } finally {
      setSaving(false);
    }
  }

  if (saved) {
    return (
      <View style={[styles.screen, styles.center, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
        <View style={styles.savedBadge}>
          <Ionicons name="checkmark" size={64} color={colors.ok} />
        </View>
        <Text style={styles.savedTitle} accessibilityRole="header">
          Saved on this phone
        </Text>
        <Text style={styles.help}>It will be sent automatically when you have signal.</Text>
        <View style={styles.fullWidth}>
          <Button primary label="Back to today's visits" onPress={goBack} />
        </View>
      </View>
    );
  }

  const hasErrors = Object.values(errors).length > 0;

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={[styles.header, { paddingTop: insets.top + space.sm }]}>
        <Pressable
          onPress={goBack}
          accessibilityRole="button"
          accessibilityLabel="Back to today's visits"
          style={styles.back}
          hitSlop={8}
        >
          <Ionicons name="chevron-back" size={28} color={colors.onBrand} />
        </Pressable>
        <Text style={styles.title} accessibilityRole="header">
          Log a Visit
        </Text>
      </View>

      <ScrollView ref={scrollRef} contentContainerStyle={styles.form} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag">
        <Field label="Shop name" error={errors.shopName} onLayout={(e) => (fieldY.current.shopName = e.nativeEvent.layout.y)}>
          <TextInput
            value={shopName}
            onChangeText={(t) => {
              setShopName(t);
              recheck({ shopName: t, outcome, note });
            }}
            onFocus={() => setFocused('shop')}
            onBlur={() => setFocused(null)}
            placeholder="e.g. Sharma General Store"
            placeholderTextColor={colors.inkSoft}
            style={[styles.input, focused === 'shop' && styles.inputFocus, !!errors.shopName && styles.inputError]}
            accessibilityLabel="Shop name"
            accessibilityHint="Required, 2 to 80 characters"
            returnKeyType="next"
            autoCapitalize="words"
          />
        </Field>

        <Field label="Outcome" error={errors.outcome} onLayout={(e) => (fieldY.current.outcome = e.nativeEvent.layout.y)}>
          <View accessibilityRole="radiogroup" style={styles.choices}>
            {OUTCOMES.map((o) => {
              const selected = outcome === o;
              return (
                <Pressable
                  key={o}
                  onPress={() => {
                    setOutcome(o);
                    recheck({ shopName, outcome: o, note });
                  }}
                  accessibilityRole="radio"
                  accessibilityLabel={OUTCOME_LABELS[o]}
                  accessibilityState={{ selected, checked: selected }}
                  style={[styles.choice, selected && styles.choiceOn]}
                >
                  <View style={[styles.choiceIcon, selected && { backgroundColor: colors.brand }]}>
                    <Ionicons name={selected ? 'checkmark' : OUTCOME_ICON[o]} size={22} color={selected ? colors.onBrand : colors.brand} />
                  </View>
                  <Text style={[styles.choiceText, selected && { color: colors.brandDark }]}>{OUTCOME_LABELS[o]}</Text>
                </Pressable>
              );
            })}
          </View>
        </Field>

        <Field label="Note (optional)" error={errors.note} onLayout={(e) => (fieldY.current.note = e.nativeEvent.layout.y)}>
          <TextInput
            value={note}
            onChangeText={(t) => {
              setNote(t);
              recheck({ shopName, outcome, note: t });
            }}
            onFocus={() => setFocused('note')}
            onBlur={() => setFocused(null)}
            multiline
            textAlignVertical="top"
            placeholder="Anything worth remembering"
            placeholderTextColor={colors.inkSoft}
            style={[styles.input, styles.noteInput, focused === 'note' && styles.inputFocus, !!errors.note && styles.inputError]}
            accessibilityLabel="Note"
          />
          <Text
            style={[styles.counter, note.length > NOTE_MAX && { color: colors.danger, fontWeight: '800' }]}
            accessibilityLabel={`${note.length} of ${NOTE_MAX} characters`}
          >
            {note.length}/{NOTE_MAX}
          </Text>
        </Field>

        <Field label="Photo (optional)">
          {photoUri ? (
            <View style={styles.gap}>
              <Image source={{ uri: photoUri }} style={styles.thumb} accessibilityLabel="Photo of the shop front" />
              <View style={styles.photoActions}>
                <View style={styles.flex}>
                  <Button label="Retake" icon="camera" onPress={() => void takePhoto()} />
                </View>
                <View style={styles.flex}>
                  <Button label="Remove" icon="trash" tone="danger" onPress={() => setPhotoUri(null)} hint="Removes the photo from this visit" />
                </View>
              </View>
            </View>
          ) : (
            <Pressable
              onPress={() => void takePhoto()}
              accessibilityRole="button"
              accessibilityLabel="Add shop photo"
              accessibilityHint="Opens the camera. Optional."
              style={styles.photoRow}
            >
              <View style={styles.photoRowIcon}>
                <Ionicons name="camera" size={22} color={colors.brand} />
              </View>
              <Text style={styles.photoRowText}>Add shop photo</Text>
              <Ionicons name="chevron-forward" size={22} color={colors.inkSoft} />
            </Pressable>
          )}
          {cameraDenied && (
            <Banner icon="information-circle" fg={colors.warn} bg={colors.warnBg} text="Camera access is off. The photo is optional – you can still save this visit without it.">
              <Button label="Open settings" icon="settings" onPress={() => void Linking.openSettings()} hint="Opens phone settings to allow camera access" />
            </Banner>
          )}
          {photoError && <Banner icon="information-circle" fg={colors.warn} bg={colors.warnBg} text={photoError} />}
        </Field>

        {saveError && <Banner icon="alert-circle" fg={colors.danger} bg={colors.dangerBg} text={saveError} />}
      </ScrollView>

      <View style={[styles.bottom, { paddingBottom: Math.max(insets.bottom, space.lg) }]}>
        {hasErrors && (
          <View style={styles.errorRow} accessibilityLiveRegion="polite">
            <Ionicons name="alert-circle" size={20} color={colors.danger} />
            <Text style={styles.errorText}>
              Fix {Object.keys(errors).length} {Object.keys(errors).length === 1 ? 'field' : 'fields'} above to save
            </Text>
          </View>
        )}
        <Button
          primary
          icon="save"
          label={saving ? 'Saving…' : 'Save visit'}
          busy={saving}
          onPress={() => void save()}
          hint="Saves the visit on this phone. No signal needed."
        />
      </View>
    </KeyboardAvoidingView>
  );
}

function Field({ label, error, onLayout, children }: { label: string; error?: string; onLayout?: (e: LayoutChangeEvent) => void; children: React.ReactNode }) {
  return (
    <View style={styles.gap} onLayout={onLayout}>
      <Text style={styles.label}>{label}</Text>
      {children}
      {error ? (
        <View style={styles.errorRow} accessibilityLiveRegion="polite">
          <Ionicons name="alert-circle" size={20} color={colors.danger} />
          <Text style={styles.errorText}>{error}</Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  center: { alignItems: 'center', justifyContent: 'center', padding: space.xl, gap: space.lg },
  fullWidth: { alignSelf: 'stretch', marginTop: space.lg },
  flex: { flex: 1 },
  gap: { gap: space.sm },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    paddingHorizontal: space.lg,
    paddingBottom: space.lg,
    backgroundColor: colors.brand,
    borderBottomLeftRadius: radius.lg + 4,
    borderBottomRightRadius: radius.lg + 4,
    ...shadowRaised,
  },
  back: { width: touch.min, height: touch.min, borderRadius: touch.min / 2, backgroundColor: 'rgba(255, 255, 255, 0.2)', alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: font.heading, lineHeight: 34, fontWeight: '800', color: colors.onBrand },
  form: { padding: space.lg, gap: space.xl },
  label: { fontSize: font.label, fontWeight: '700', color: colors.ink },
  input: {
    minHeight: touch.min,
    borderWidth: 1.5,
    borderColor: colors.line,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    paddingHorizontal: space.lg,
    paddingVertical: space.md,
    fontSize: font.body,
    color: colors.ink,
  },
  inputFocus: { borderColor: colors.brand, borderWidth: 2 },
  inputError: { borderColor: colors.danger, borderWidth: 2, backgroundColor: '#FFF6F5' },
  noteInput: { minHeight: 120 },
  counter: { fontSize: font.small, color: colors.inkSoft, alignSelf: 'flex-end' },
  choices: { flexDirection: 'row', flexWrap: 'wrap', gap: space.md },
  choice: {
    flexGrow: 1,
    flexBasis: '45%',
    minHeight: 92,
    justifyContent: 'space-between',
    gap: space.sm,
    padding: space.md,
    borderWidth: 1.5,
    borderColor: colors.line,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    ...shadow,
  },
  choiceOn: { borderColor: colors.brand, borderWidth: 2, backgroundColor: colors.brandSoft },
  choiceIcon: { width: 36, height: 36, borderRadius: 18, backgroundColor: colors.brandSoft, alignItems: 'center', justifyContent: 'center' },
  choiceText: { fontSize: font.body, fontWeight: '700', color: colors.ink },
  photoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    minHeight: touch.min + 4,
    paddingHorizontal: space.md,
    borderWidth: 1.5,
    borderColor: colors.line,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
  },
  photoRowIcon: { width: 36, height: 36, borderRadius: 18, backgroundColor: colors.brandSoft, alignItems: 'center', justifyContent: 'center' },
  photoRowText: { flex: 1, fontSize: font.body, fontWeight: '700', color: colors.ink },
  thumb: { width: '100%', height: 200, borderRadius: radius.lg, backgroundColor: colors.hairline },
  photoActions: { flexDirection: 'row', gap: space.md },
  errorRow: { flexDirection: 'row', alignItems: 'center', gap: space.xs },
  errorText: { fontSize: font.label, color: colors.danger, fontWeight: '600', flex: 1 },
  help: { fontSize: font.body, color: colors.inkSoft, textAlign: 'center' },
  savedBadge: { width: 112, height: 112, borderRadius: 56, backgroundColor: colors.okBg, alignItems: 'center', justifyContent: 'center' },
  savedTitle: { fontSize: font.heading, fontWeight: '800', color: colors.ink, textAlign: 'center' },
  bottom: {
    paddingHorizontal: space.lg,
    paddingTop: space.md,
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.hairline,
    gap: space.sm,
  },
});
