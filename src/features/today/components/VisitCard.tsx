import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { Image, Pressable, Text, View } from 'react-native';

import { Button } from '@/components/Button';
import { StatusChip } from '@/components/StatusChip';
import { formatLocalTime } from '@/domain/dates';
import { OUTCOME_LABELS, type Visit } from '@/domain/types';
import { colors, OUTCOME_ICON } from '@/theme';
import { card as s } from '../styles';

/** One visit. Long-press starts selecting; while selecting, tapping toggles it. */
export function VisitCard({ visit, selecting, selected, onToggle, onRetry }: { visit: Visit; selecting: boolean; selected: boolean; onToggle: () => void; onRetry: () => void }) {
  const [open, setOpen] = useState(false);
  const time = formatLocalTime(visit.createdAt);
  const outcome = OUTCOME_LABELS[visit.outcome];
  const hasDetails = !!visit.note || !!visit.photoUri; // nothing to expand otherwise
  return (
    <View style={[s.root, selected && s.selected]}>
      <Pressable
        onPress={selecting ? onToggle : undefined}
        onLongPress={selecting ? undefined : onToggle}
        delayLongPress={350}
        accessibilityRole={selecting ? 'checkbox' : 'button'}
        accessibilityLabel={`${visit.shopName}, ${outcome}, at ${time}`}
        accessibilityHint={selecting ? 'Double tap to select or unselect' : 'Long press to select for deleting'}
        accessibilityState={selecting ? { checked: selected } : undefined}
        accessibilityActions={selecting ? undefined : [{ name: 'longpress', label: 'Select' }]}
        onAccessibilityAction={onToggle}
        style={s.top}
      >
        <View style={s.avatar}>
          {selecting ? (
            <Ionicons name={selected ? 'checkmark-circle' : 'ellipse-outline'} size={32} color={selected ? colors.brand : colors.inkSoft} />
          ) : (
            <Ionicons name={OUTCOME_ICON[visit.outcome]} size={22} color={colors.brand} />
          )}
        </View>
        <View style={s.main}>
          <Text style={s.shop}>{visit.shopName}</Text>
          <Text style={s.meta}>
            <Text>{outcome}</Text> · {time}
          </Text>
        </View>
        <StatusChip status={visit.syncStatus} compact />
      </Pressable>

      {!selecting && visit.syncStatus === 'failed' && (
        <Button tone="danger" icon="refresh" label="Retry" onPress={onRetry} hint={`Retry syncing the visit to ${visit.shopName}`} />
      )}
      {!selecting && hasDetails && (
        <Pressable
          onPress={() => setOpen((o) => !o)}
          accessibilityRole="button"
          accessibilityLabel={open ? 'Hide details' : 'View details'}
          accessibilityState={{ expanded: open }}
          style={s.toggle}
        >
          <Text style={s.toggleText}>{open ? 'Hide details' : 'View details'}</Text>
          <Ionicons name={open ? 'chevron-up' : 'chevron-down'} size={20} color={colors.brand} />
        </Pressable>
      )}
      {!selecting && open && (
        <View style={s.details}>
          {!!visit.note && <Text style={s.note}>{visit.note}</Text>}
          {!!visit.photoUri && <Image source={{ uri: visit.photoUri }} style={s.photo} accessibilityLabel={`Photo of ${visit.shopName}`} />}
        </View>
      )}
    </View>
  );
}
