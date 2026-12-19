import Ionicons from '@expo/vector-icons/Ionicons';
import { Text, View } from 'react-native';

import { colors } from '@/theme';
import { header as s } from '../styles';
import type { SummaryLook } from '../summary';

/** Brand row (with online/offline pill), date, title and the one-line summary. */
export function TodayHeader({ online, dateLine, title, summary }: { online: boolean | null; dateLine: string; title: string; summary: SummaryLook }) {
  const offline = online === false;
  const net = offline ? { fg: colors.warn, bg: colors.warnBg } : { fg: colors.ok, bg: colors.okBg };
  return (
    <>
      <View style={s.brandRow}>
        <View style={s.logo}>
          <Ionicons name="cellular" size={18} color={colors.brand} />
        </View>
        <Text style={s.brand}>Works Without Signal</Text>
        <View style={[s.netPill, { backgroundColor: net.bg }]} accessible accessibilityLabel={offline ? 'Phone is offline' : 'Phone is online'}>
          <Ionicons name={offline ? 'cloud-offline' : 'cloud-done'} size={16} color={net.fg} />
          <Text style={[s.netText, { color: net.fg }]}>{offline ? 'Offline' : 'Online'}</Text>
        </View>
      </View>
      <Text style={s.date}>{dateLine}</Text>
      <Text style={s.title} accessibilityRole="header">
        {title}
      </Text>
      <View style={[s.summary, { backgroundColor: summary.bg }]} accessible accessibilityLabel={summary.text}>
        <Ionicons name={summary.icon} size={18} color={summary.fg} />
        <Text style={[s.summaryText, { color: summary.fg }]}>{summary.text}</Text>
      </View>
    </>
  );
}
