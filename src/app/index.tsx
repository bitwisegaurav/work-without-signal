import Ionicons from '@expo/vector-icons/Ionicons';
import { useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { FlatList, Image, Pressable, RefreshControl, StyleSheet, Switch, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { formatLocalTime } from '@/domain/dates';
import { OUTCOME_LABELS, type Visit } from '@/domain/types';
import { getSimulateFailure, setSimulateFailure } from '@/sync/mockApi';
import { Banner, Button, StatusChip } from '@/ui/components';
import { colors, font, OUTCOME_ICON, radius, shadow, shadowRaised, space, touch } from '@/ui/theme';
import { useOnline } from '@/ui/useOnline';
import { useVisits } from '@/ui/useVisits';

export default function TodayScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { visits, loaded, now, refresh, retryAll, retryOne } = useVisits();
  const online = useOnline();
  const [simulate, setSimulate] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    getSimulateFailure().then(setSimulate).catch(() => {});
  }, []);

  const toggleSimulate = useCallback(async () => {
    const next = !simulate;
    setSimulate(next);
    await setSimulateFailure(next);
  }, [simulate]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await refresh();
    setRefreshing(false);
  }, [refresh]);

  const failed = visits.filter((v) => v.syncStatus === 'failed').length;
  const unsynced = visits.filter((v) => v.syncStatus !== 'synced').length;
  const waiting = unsynced - failed;
  const today = now.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' });

  // One compact summary in the pinned header instead of stat cards: "17 visits · All synced".
  const count = `${visits.length} ${visits.length === 1 ? 'visit' : 'visits'}`;
  const detail = failed > 0 || waiting > 0
    ? [waiting > 0 && `${waiting} waiting`, failed > 0 && `${failed} failed`].filter(Boolean).join(' · ')
    : 'All synced';
  const summary = visits.length === 0 ? 'No visits yet' : `${count} · ${detail}`;
  const tone =
    visits.length === 0 || (failed === 0 && waiting === 0)
      ? { fg: colors.onBrand, bg: 'rgba(255, 255, 255, 0.2)', icon: (visits.length === 0 ? 'storefront-outline' : 'checkmark-circle') as 'checkmark-circle' }
      : failed > 0
        ? { fg: colors.danger, bg: colors.dangerBg, icon: 'alert-circle' as const }
        : { fg: colors.warn, bg: colors.warnBg, icon: 'time-outline' as const };

  // Banners only appear when something needs attention.
  const header = failed > 0 || unsynced > 0 || online === false ? (
    <View style={styles.headerBlock}>
      {online === false && (
        <Banner icon="cloud-offline" text="Offline – visits are saved on this phone" fg={colors.warn} bg={colors.warnBg} />
      )}
      {failed > 0 ? (
        <Banner icon="alert-circle" text={`${failed} failed to sync · ${unsynced} not synced yet`} fg={colors.danger} bg={colors.dangerBg}>
          <Button label="Retry failed syncs" icon="refresh" onPress={() => void retryAll()} tone="danger" primary hint="Tries to send every unsynced visit again" />
        </Banner>
      ) : unsynced > 0 ? (
        <Banner icon="cloud-upload-outline" text={`${unsynced} saved on phone – waiting to sync`} fg={colors.info} bg={colors.infoBg} />
      ) : null}
    </View>
  ) : undefined;

  const footer = (
    <View style={styles.demo}>
      <Text style={styles.demoTag}>Demo tools</Text>
      <Pressable
        onPress={() => void toggleSimulate()}
        accessibilityRole="switch"
        accessibilityLabel="Simulate sync failure"
        accessibilityHint="Demo only. When on, every sync attempt fails so you can test retry."
        accessibilityState={{ checked: simulate }}
        style={styles.demoRow}
      >
        <Text style={styles.demoText}>Simulate sync failure: {simulate ? 'ON' : 'OFF'}</Text>
        <Switch
          value={simulate}
          onValueChange={() => void toggleSimulate()}
          trackColor={{ false: colors.line, true: colors.danger }}
          thumbColor={colors.surface}
          accessible={false}
        />
      </Pressable>
    </View>
  );

  return (
    <View style={styles.screen}>
      {/* Pinned header; extends behind the status bar. */}
      <View style={[styles.topBar, { paddingTop: insets.top + space.sm }]}>
        <View style={styles.brandRow}>
          <View style={styles.logo}>
            <Ionicons name="cellular" size={18} color={colors.brand} />
          </View>
          <Text style={styles.brand}>Works Without Signal</Text>
          <View
            style={[styles.netPill, { backgroundColor: online === false ? colors.warnBg : colors.okBg }]}
            accessible
            accessibilityLabel={online === false ? 'Phone is offline' : 'Phone is online'}
          >
            <Ionicons
              name={online === false ? 'cloud-offline' : 'cloud-done'}
              size={16}
              color={online === false ? colors.warn : colors.ok}
            />
            <Text style={[styles.netText, { color: online === false ? colors.warn : colors.ok }]}>
              {online === false ? 'Offline' : 'Online'}
            </Text>
          </View>
        </View>
        <Text style={styles.date}>{today}</Text>
        <Text style={styles.title} accessibilityRole="header">
          Today&apos;s Visits
        </Text>
        <View style={[styles.summary, { backgroundColor: tone.bg }]} accessible accessibilityLabel={summary}>
          <Ionicons name={tone.icon} size={18} color={tone.fg} />
          <Text style={[styles.summaryText, { color: tone.fg }]}>{summary}</Text>
        </View>
      </View>

      <FlatList
        data={visits}
        keyExtractor={(v) => v.id}
        renderItem={({ item }) => <VisitRow visit={item} onRetry={() => void retryOne(item.id)} />}
        ListHeaderComponent={header}
        ListFooterComponent={footer}
        ListEmptyComponent={
          loaded ? (
            <View style={styles.empty}>
              <View style={styles.emptyIcon}>
                <Ionicons name="storefront-outline" size={40} color={colors.brand} />
              </View>
              <Text style={styles.emptyTitle}>No visits yet today</Text>
              <Text style={styles.emptyText}>
                Tap “Log visit” after you see a shop. It works without signal – everything is saved on this phone and
                sent automatically when you are back online.
              </Text>
            </View>
          ) : undefined
        }
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => void onRefresh()} />}
      />

      {/* Labelled action bar below the list, so it never covers a row. */}
      <View style={[styles.bottom, { paddingBottom: Math.max(insets.bottom, space.lg) }]}>
        <Button primary icon="add" label="Log visit" onPress={() => router.push('/log')} hint="Opens the form to record a shop visit" />
      </View>
    </View>
  );
}

function VisitRow({ visit, onRetry }: { visit: Visit; onRetry: () => void }) {
  const [open, setOpen] = useState(false);
  const time = formatLocalTime(visit.createdAt);
  const outcome = OUTCOME_LABELS[visit.outcome];
  const hasDetails = !!visit.note || !!visit.photoUri; // nothing to expand otherwise
  return (
    <View style={styles.card}>
      <View
        style={styles.cardTop}
        accessible
        accessibilityLabel={`${visit.shopName}, ${outcome}, at ${time}`}
      >
        <View style={styles.avatar}>
          <Ionicons name={OUTCOME_ICON[visit.outcome]} size={22} color={colors.brand} />
        </View>
        <View style={styles.cardMain}>
          <Text style={styles.shop}>{visit.shopName}</Text>
          <Text style={styles.meta}>
            <Text>{outcome}</Text> · {time}
          </Text>
        </View>
        <StatusChip status={visit.syncStatus} compact />
      </View>
      {visit.syncStatus === 'failed' && (
        <Button label="Retry" icon="refresh" onPress={onRetry} tone="danger" hint={`Retry syncing the visit to ${visit.shopName}`} />
      )}
      {hasDetails && (
        <Pressable
          onPress={() => setOpen((o) => !o)}
          accessibilityRole="button"
          accessibilityLabel={open ? 'Hide details' : 'View details'}
          accessibilityState={{ expanded: open }}
          style={styles.detailsToggle}
        >
          <Text style={styles.detailsToggleText}>{open ? 'Hide details' : 'View details'}</Text>
          <Ionicons name={open ? 'chevron-up' : 'chevron-down'} size={20} color={colors.brand} />
        </Pressable>
      )}
      {open && (
        <View style={styles.details}>
          {!!visit.note && <Text style={styles.note}>{visit.note}</Text>}
          {!!visit.photoUri && (
            <Image source={{ uri: visit.photoUri }} style={styles.photo} accessibilityLabel={`Photo of ${visit.shopName}`} />
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  topBar: {
    backgroundColor: colors.brand,
    paddingHorizontal: space.lg,
    paddingBottom: space.lg,
    gap: space.xs,
    borderBottomLeftRadius: radius.lg + 4,
    borderBottomRightRadius: radius.lg + 4,
    ...shadowRaised,
  },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: space.sm, marginBottom: space.xs },
  logo: { width: 30, height: 30, borderRadius: 9, backgroundColor: colors.onBrand, alignItems: 'center', justifyContent: 'center' },
  brand: { flex: 1, fontSize: font.label, fontWeight: '700', color: colors.onBrand },
  netPill: { flexDirection: 'row', alignItems: 'center', gap: space.xs, paddingHorizontal: space.md, paddingVertical: 6, borderRadius: radius.pill },
  netText: { fontSize: font.small, fontWeight: '700' },
  date: { fontSize: font.label, color: colors.brandSoft, fontWeight: '600' },
  title: { fontSize: font.heading, lineHeight: 34, fontWeight: '800', color: colors.onBrand },
  summary: { flexDirection: 'row', alignItems: 'center', gap: space.xs, alignSelf: 'flex-start', marginTop: space.xs, paddingHorizontal: space.md, paddingVertical: 6, borderRadius: radius.pill },
  summaryText: { fontSize: font.label, fontWeight: '700' },

  list: { padding: space.lg, gap: space.md, flexGrow: 1 },
  headerBlock: { gap: space.md, marginBottom: space.xs },

  card: { backgroundColor: colors.surface, borderRadius: radius.lg, paddingHorizontal: space.lg, paddingVertical: space.md, gap: space.sm, ...shadow },
  cardTop: { flexDirection: 'row', alignItems: 'center', gap: space.md, minHeight: touch.min },
  avatar: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.brandSoft, alignItems: 'center', justifyContent: 'center' },
  cardMain: { flex: 1, gap: 2 },
  shop: { fontSize: font.body + 1, lineHeight: 24, fontWeight: '700', color: colors.ink },
  meta: { fontSize: font.small, color: colors.inkSoft, fontWeight: '500', fontVariant: ['tabular-nums'] },
  detailsToggle: { flexDirection: 'row', alignItems: 'center', gap: space.xs, minHeight: 44, borderTopWidth: 1, borderTopColor: colors.hairline },
  detailsToggleText: { fontSize: font.label, fontWeight: '700', color: colors.brand },
  details: { gap: space.md, paddingBottom: space.xs },
  note: { fontSize: font.body, color: colors.ink, lineHeight: 24 },
  photo: { width: '100%', height: 220, borderRadius: radius.md, backgroundColor: colors.hairline },

  empty: { alignItems: 'center', gap: space.md, padding: space.xl },
  emptyIcon: { width: 84, height: 84, borderRadius: 42, backgroundColor: colors.brandSoft, alignItems: 'center', justifyContent: 'center' },
  emptyTitle: { fontSize: font.title, fontWeight: '800', color: colors.ink, textAlign: 'center' },
  emptyText: { fontSize: font.body, color: colors.inkSoft, textAlign: 'center', lineHeight: 25 },

  demo: { marginTop: space.lg, backgroundColor: colors.surface, borderRadius: radius.md, borderWidth: 1, borderColor: colors.line, borderStyle: 'dashed', padding: space.md, gap: space.xs },
  demoTag: { fontSize: font.small, fontWeight: '700', color: colors.inkSoft },
  demoRow: { flexDirection: 'row', alignItems: 'center', gap: space.md, minHeight: touch.min },
  demoText: { fontSize: font.label, color: colors.ink, flex: 1, fontWeight: '600' },

  bottom: {
    paddingHorizontal: space.lg,
    paddingTop: space.md,
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.hairline,
  },
});
