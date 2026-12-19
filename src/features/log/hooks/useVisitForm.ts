import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo } from 'react-native';

import { persistPhoto } from '@/data/photo';
import { createVisit } from '@/data/visitRepo';
import type { Outcome } from '@/domain/types';
import { validateVisit, type FieldErrors, type VisitInput } from '@/domain/validation';
import { syncIfOnline } from '@/sync/syncService';

type FieldName = keyof FieldErrors;

/** Form state, validation, and the save-then-sync flow for logging a visit. */
export function useVisitForm({ photoUri, onSaved, scrollToField }: { photoUri: string | null; onSaved: () => void; scrollToField: (name: FieldName) => void }) {
  const [shopName, setShopName] = useState('');
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const [note, setNote] = useState('');
  const [errors, setErrors] = useState<FieldErrors>({});
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const submitting = useRef(false); // synchronous guard against double taps
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  // Once a field is showing an error, re-check it as the user edits so the message clears when fixed.
  const recheck = (next: VisitInput) =>
    setErrors((shown) => {
      const now = validateVisit(next);
      return Object.fromEntries(Object.entries(now).filter(([k]) => k in shown)) as FieldErrors;
    });

  const changeShopName = (t: string) => {
    setShopName(t);
    recheck({ shopName: t, outcome, note });
  };
  const changeOutcome = (o: Outcome) => {
    setOutcome(o);
    recheck({ shopName, outcome: o, note });
  };
  const changeNote = (t: string) => {
    setNote(t);
    recheck({ shopName, outcome, note: t });
  };

  async function save() {
    if (submitting.current) return;
    const found = validateVisit({ shopName, outcome, note });
    setErrors(found);
    const messages = Object.values(found);
    if (messages.length > 0) {
      AccessibilityInfo.announceForAccessibility(`Cannot save. ${messages.join('. ')}`);
      const first = (['shopName', 'outcome', 'note'] as const).find((k) => found[k]);
      if (first) scrollToField(first);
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
      timer.current = setTimeout(onSaved, 1500);
    } catch {
      submitting.current = false;
      setSaveError('Could not save this visit on the phone. Your entries are still here – try again.');
    } finally {
      setSaving(false);
    }
  }

  return { shopName, outcome, note, errors, saving, saved, saveError, changeShopName, changeOutcome, changeNote, save };
}
