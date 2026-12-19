import Ionicons from '@expo/vector-icons/Ionicons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Banner } from '@/components/Banner';
import { Button } from '@/components/Button';
import { colors, space } from '@/theme';
import { Field } from './components/Field';
import { LogHeader } from './components/LogHeader';
import { OutcomePicker } from './components/OutcomePicker';
import { PhotoField } from './components/PhotoField';
import { SavedView } from './components/SavedView';
import { usePhoto } from './hooks/usePhoto';
import { useScrollToField } from './hooks/useScrollToField';
import { useVisitForm } from './hooks/useVisitForm';
import { field as f, screen } from './styles';

const NOTE_MAX = 500;

export default function LogVisitScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [focused, setFocused] = useState<'shop' | 'note' | null>(null);
  const photo = usePhoto();
  const goBack = () => (router.canGoBack() ? router.back() : router.replace('/'));
  const { scrollRef, trackField, scrollToField } = useScrollToField();
  const form = useVisitForm({ photoUri: photo.uri, onSaved: goBack, scrollToField });
  const { errors } = form;
  const errorCount = Object.keys(errors).length;

  if (form.saved) return <SavedView onBack={goBack} />;

  return (
    <KeyboardAvoidingView style={screen.root} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <LogHeader onBack={goBack} />

      <ScrollView ref={scrollRef} contentContainerStyle={screen.form} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag">
        <Field label="Shop name" error={errors.shopName} onLayout={trackField('shopName')}>
          <TextInput
            value={form.shopName}
            onChangeText={form.changeShopName}
            onFocus={() => setFocused('shop')}
            onBlur={() => setFocused(null)}
            placeholder="e.g. Sharma General Store"
            placeholderTextColor={colors.inkSoft}
            style={[f.input, focused === 'shop' && f.inputFocus, !!errors.shopName && f.inputError]}
            accessibilityLabel="Shop name"
            accessibilityHint="Required, 2 to 80 characters"
            returnKeyType="next"
            autoCapitalize="words"
          />
        </Field>

        <Field label="Outcome" error={errors.outcome} onLayout={trackField('outcome')}>
          <OutcomePicker value={form.outcome} onChange={form.changeOutcome} />
        </Field>

        <Field label="Note (optional)" error={errors.note} onLayout={trackField('note')}>
          <TextInput
            value={form.note}
            onChangeText={form.changeNote}
            onFocus={() => setFocused('note')}
            onBlur={() => setFocused(null)}
            multiline
            textAlignVertical="top"
            placeholder="Anything worth remembering"
            placeholderTextColor={colors.inkSoft}
            style={[f.input, f.noteInput, focused === 'note' && f.inputFocus, !!errors.note && f.inputError]}
            accessibilityLabel="Note"
          />
          <Text style={[f.counter, form.note.length > NOTE_MAX && f.counterOver]} accessibilityLabel={`${form.note.length} of ${NOTE_MAX} characters`}>
            {form.note.length}/{NOTE_MAX}
          </Text>
        </Field>

        <Field label="Photo (optional)">
          <PhotoField uri={photo.uri} cameraDenied={photo.cameraDenied} error={photo.error} onTake={() => void photo.take()} onRemove={photo.remove} />
        </Field>

        {form.saveError && <Banner icon="alert-circle" fg={colors.danger} bg={colors.dangerBg} text={form.saveError} />}
      </ScrollView>

      <View style={[screen.bottom, { paddingBottom: Math.max(insets.bottom, space.lg) }]}>
        {errorCount > 0 && (
          <View style={f.errorRow} accessibilityLiveRegion="polite">
            <Ionicons name="alert-circle" size={20} color={colors.danger} />
            <Text style={f.errorText}>
              Fix {errorCount} {errorCount === 1 ? 'field' : 'fields'} above to save
            </Text>
          </View>
        )}
        <Button primary icon="save" label={form.saving ? 'Saving…' : 'Save visit'} busy={form.saving} onPress={() => void form.save()} hint="Saves the visit on this phone. No signal needed." />
      </View>
    </KeyboardAvoidingView>
  );
}
