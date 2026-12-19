import { useRef } from 'react';
import type { LayoutChangeEvent, ScrollViewInstance } from 'react-native';

import type { FieldErrors } from '@/domain/validation';
import { space } from '@/theme';

type FieldName = keyof FieldErrors;

/** Remembers where each form field sits so Save can scroll the first invalid one into view. */
export function useScrollToField() {
  const scrollRef = useRef<ScrollViewInstance>(null);
  const fieldY = useRef<Partial<Record<FieldName, number>>>({});

  const trackField = (name: FieldName) => (e: LayoutChangeEvent) => {
    fieldY.current[name] = e.nativeEvent.layout.y;
  };
  const scrollToField = (name: FieldName) => {
    scrollRef.current?.scrollTo({ y: Math.max((fieldY.current[name] ?? 0) - space.lg, 0), animated: true });
  };

  return { scrollRef, trackField, scrollToField };
}
