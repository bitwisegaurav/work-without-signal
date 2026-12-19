import { useRouter } from 'expo-router';
import { useState } from 'react';
import { FlatList, RefreshControl, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/Button';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { useOnline } from '@/hooks/useOnline';
import { DATE_LABELS, DEFAULT_FILTER } from '@/domain/types';
import { colors, space } from '@/theme';
import { EmptyState } from './components/EmptyState';
import { FilterBar } from './components/FilterBar';
import { FilterSheet } from './components/FilterSheet';
import { ListFooter } from './components/ListFooter';
import { SelectionBar } from './components/SelectionBar';
import { SyncBanners } from './components/SyncBanners';
import { TodayHeader } from './components/TodayHeader';
import { VisitCard } from './components/VisitCard';
import { VisitSkeleton } from './components/VisitSkeleton';
import { useDeleteConfirm } from './hooks/useDeleteConfirm';
import { useSelection } from './hooks/useSelection';
import { useSimulateFailure } from './hooks/useSimulateFailure';
import { PAGE_SIZE, useVisits } from './hooks/useVisits';
import { header, screen } from './styles';
import { describeSummary } from './summary';

export default function TodayScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const online = useOnline();
  const { visits, summary, filter, setFilter, loading, loadingMore, hasMore, loadMore, now, refresh, retryAll, retryOne, remove } = useVisits();
  const selection = useSelection(visits);
  const del = useDeleteConfirm(remove, selection.clear);
  const { simulate, toggle: toggleSimulate } = useSimulateFailure();
  const [sheetOpen, setSheetOpen] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = async () => {
    setRefreshing(true);
    await refresh();
    setRefreshing(false);
  };

  const count = selection.selected.size;
  const unsyncedSelected = selection.selectedVisits.filter((v) => v.syncStatus !== 'synced').length;
  const unsynced = summary.failed + summary.waiting;
  const isToday = filter.date === 'today';
  const dateLine = isToday ? now.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' }) : DATE_LABELS[filter.date];
  const isDefaultFilter = JSON.stringify(filter) === JSON.stringify(DEFAULT_FILTER);

  return (
    <View style={screen.root}>
      <View style={[header.bar, { paddingTop: insets.top + space.sm }]}>
        {selection.selecting ? (
          <SelectionBar count={count} hasMore={hasMore} onCancel={selection.clear} onSelectAll={selection.selectAll} />
        ) : (
          <TodayHeader online={online} dateLine={dateLine} title={isToday ? "Today's Visits" : 'Visits'} summary={describeSummary(summary)} />
        )}
      </View>

      {!selection.selecting && <FilterBar filter={filter} onOpen={() => setSheetOpen(true)} />}

      <FlatList
        testID="visit-list"
        data={visits}
        extraData={selection.selected}
        keyExtractor={(v) => v.id}
        renderItem={({ item }) => (
          <VisitCard
            visit={item}
            selecting={selection.selecting}
            selected={selection.selected.has(item.id)}
            onToggle={() => selection.toggle(item.id)}
            onRetry={() => void retryOne(item.id)}
          />
        )}
        ListHeaderComponent={unsynced > 0 || online === false ? <SyncBanners online={online} failed={summary.failed} unsynced={unsynced} onRetryAll={() => void retryAll()} /> : undefined}
        ListEmptyComponent={loading ? <VisitSkeleton /> : <EmptyState filtered={!isDefaultFilter} onClearFilters={() => setFilter(DEFAULT_FILTER)} />}
        ListFooterComponent={
          loading ? undefined : (
            <ListFooter loadingMore={loadingMore} showEnd={!hasMore && visits.length > PAGE_SIZE} simulate={simulate} onToggleSimulate={() => void toggleSimulate()} />
          )
        }
        contentContainerStyle={screen.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => void onRefresh()} colors={[colors.brand]} />}
        onEndReached={() => void loadMore()}
        onEndReachedThreshold={0.4}
      />

      {/* Action bar below the list, so it never covers a row. */}
      <View style={[screen.bottomBar, { paddingBottom: Math.max(insets.bottom, space.lg) }]}>
        {selection.selecting ? (
          <Button primary tone="danger" icon="trash" label={`Delete (${count})`} onPress={del.ask} hint="Asks you to confirm before deleting the selected visits" />
        ) : (
          <Button primary icon="add" label="Log visit" onPress={() => router.push('/log')} hint="Opens the form to record a shop visit" />
        )}
      </View>

      <FilterSheet visible={sheetOpen} filter={filter} onChange={setFilter} onClose={() => setSheetOpen(false)} />
      <ConfirmDialog
        visible={del.open}
        title={`Delete ${count} ${count === 1 ? 'visit' : 'visits'}?`}
        message={
          `This removes ${count === 1 ? 'it' : 'them'} from this phone, including notes and photos. This can't be undone.` +
          (unsyncedSelected > 0 ? ` ${unsyncedSelected} ${unsyncedSelected === 1 ? 'has' : 'have'} not synced yet and will be lost for good.` : '')
        }
        confirmLabel="Delete"
        busy={del.deleting}
        error={del.error}
        onConfirm={() => void del.confirm([...selection.selected])}
        onCancel={del.cancel}
      />
    </View>
  );
}
