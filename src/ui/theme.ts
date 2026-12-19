// Single source of design tokens.
// "Field Desk": cool grey canvas, white surfaces, deep-teal brand, tinted status pills.
// Sync status is always icon + text (never colour alone).
import type { Outcome, SyncStatus } from '@/domain/types';

export const colors = {
  bg: '#F3F5F7', // screen canvas
  surface: '#FFFFFF',
  ink: '#0F1B2D', // primary text, 16:1 on white
  inkSoft: '#475467', // secondary text, 7.6:1 on white
  line: '#D0D5DD', // input borders
  hairline: '#E4E7EC', // dividers, card edges
  brand: '#0B6B63', // primary actions; white text 6:1
  brandDark: '#084F49',
  brandSoft: '#E3F2F0',
  onBrand: '#FFFFFF',
  warn: '#8A4B00',
  warnBg: '#FEF0C7',
  danger: '#B42318',
  dangerBg: '#FEE4E2',
  ok: '#05603A',
  okBg: '#D1FADF',
  info: '#1E40AF',
  infoBg: '#DBEAFE',
};

export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 };
export const radius = { sm: 10, md: 14, lg: 20, pill: 999 };
export const touch = { min: 52, primary: 58 };

// Type scale (body >= 17).
export const font = { small: 15, body: 17, label: 16, title: 20, heading: 28 };

// Layered, low-opacity, wide-blur shadows read as soft depth (elevation on Android is harsher).
export const shadow = {
  boxShadow: '0 1px 2px rgba(16, 24, 40, 0.04), 0 6px 20px rgba(16, 24, 40, 0.07)',
};
export const shadowRaised = {
  boxShadow: '0 2px 4px rgba(11, 107, 99, 0.12), 0 10px 28px rgba(16, 24, 40, 0.2)',
};

type StatusIcon = 'time-outline' | 'sync' | 'alert-circle' | 'checkmark-circle';

// `label` is the full wording (screen readers, banners); `short` fits beside a row.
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
