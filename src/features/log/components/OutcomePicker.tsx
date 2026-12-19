import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, Text, View } from 'react-native';

import { OUTCOMES, OUTCOME_LABELS, type Outcome } from '@/domain/types';
import { colors, OUTCOME_ICON } from '@/theme';
import { outcome as s } from '../styles';

/** 2x2 grid of large tiles; one can be selected. */
export function OutcomePicker({ value, onChange }: { value: Outcome | null; onChange: (o: Outcome) => void }) {
  return (
    <View accessibilityRole="radiogroup" style={s.choices}>
      {OUTCOMES.map((o) => {
        const selected = value === o;
        return (
          <Pressable
            key={o}
            onPress={() => onChange(o)}
            accessibilityRole="radio"
            accessibilityLabel={OUTCOME_LABELS[o]}
            accessibilityState={{ selected, checked: selected }}
            style={[s.choice, selected && s.choiceOn]}
          >
            <View style={[s.icon, selected && s.iconOn]}>
              <Ionicons name={selected ? 'checkmark' : OUTCOME_ICON[o]} size={22} color={selected ? colors.onBrand : colors.brand} />
            </View>
            <Text style={[s.text, selected && s.textOn]}>{OUTCOME_LABELS[o]}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}
