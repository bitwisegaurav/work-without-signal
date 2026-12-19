// How domain values look: icons and colours for sync statuses and outcomes.
import type { Outcome, SyncStatus } from '@/domain/types';
import { colors } from './tokens';

type StatusIcon = 'time-outline' | 'sync' | 'alert-circle' | 'checkmark-circle';

// `label` is the full wording (screen readers, banners); `short` fits beside a row.
// Status is always icon + text, never colour alone.
export const STATUS_UI: Record<SyncStatus, { label: string; short: string; icon: StatusIcon; fg: string; bg: string }> = {
  pending: { label: 'Saved on phone – waiting to sync', short: 'Waiting', icon: 'time-outline', fg: colors.warn, bg: colors.warnBg },
  syncing: { label: 'Syncing…', short: 'Syncing…', icon: 'sync', fg: colors.info, bg: colors.infoBg },
  failed: { label: 'Sync failed – use Retry', short: 'Failed', icon: 'alert-circle', fg: colors.danger, bg: colors.dangerBg },
  synced: { label: 'Synced', short: 'Synced', icon: 'checkmark-circle', fg: colors.ok, bg: colors.okBg },
};

export const OUTCOME_ICON: Record<Outcome, 'cash-outline' | 'call-outline' | 'close-circle-outline' | 'lock-closed-outline'> = {
  sale: 'cash-outline',
  follow_up: 'call-outline',
  no_interest: 'close-circle-outline',
  closed: 'lock-closed-outline',
};
