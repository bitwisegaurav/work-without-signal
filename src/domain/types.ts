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
