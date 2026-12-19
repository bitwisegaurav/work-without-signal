export type Outcome = 'sale' | 'follow_up' | 'no_interest' | 'closed';
export type SyncStatus = 'pending' | 'syncing' | 'failed' | 'synced';

export interface Visit {
  id: string;
  shopName: string;
  outcome: Outcome;
  note: string;
  photoUri: string | null;
  createdAt: string; // ISO UTC
  syncStatus: SyncStatus;
  lastError: string | null;
  syncedAt: string | null;
}

export const OUTCOMES: Outcome[] = ['sale', 'follow_up', 'no_interest', 'closed'];

export const OUTCOME_LABELS: Record<Outcome, string> = {
  sale: 'Sale',
  follow_up: 'Follow-up needed',
  no_interest: 'No interest',
  closed: 'Shop closed',
};

// --- List filters (date / type / sync status) ---
export type DatePreset = 'today' | 'yesterday' | 'week' | 'all';
export type StatusFilter = 'all' | 'waiting' | 'failed' | 'synced';

export interface VisitFilter {
  date: DatePreset;
  outcome: Outcome | 'all';
  status: StatusFilter;
}

export const DEFAULT_FILTER: VisitFilter = { date: 'today', outcome: 'all', status: 'all' };

export const DATE_LABELS: Record<DatePreset, string> = {
  today: 'Today',
  yesterday: 'Yesterday',
  week: 'Last 7 days',
  all: 'All time',
};

export const STATUS_FILTER_LABELS: Record<StatusFilter, string> = {
  all: 'All',
  waiting: 'Waiting to sync',
  failed: 'Failed',
  synced: 'Synced',
};
