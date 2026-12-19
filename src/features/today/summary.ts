import type { VisitSummary } from '@/data/visitRepo';
import { colors } from '@/theme';

export interface SummaryLook {
  text: string;
  fg: string;
  bg: string;
  icon: 'checkmark-circle' | 'storefront-outline' | 'alert-circle' | 'time-outline';
}

/** The header's one-line summary, e.g. "17 visits · All synced", and how to colour it. */
export function describeSummary({ total, waiting, failed }: VisitSummary): SummaryLook {
  if (total === 0) return { text: 'No visits', fg: colors.onBrand, bg: 'rgba(255, 255, 255, 0.2)', icon: 'storefront-outline' };
  const count = `${total} ${total === 1 ? 'visit' : 'visits'}`;
  if (failed === 0 && waiting === 0) {
    return { text: `${count} · All synced`, fg: colors.onBrand, bg: 'rgba(255, 255, 255, 0.2)', icon: 'checkmark-circle' };
  }
  const detail = [waiting > 0 && `${waiting} waiting`, failed > 0 && `${failed} failed`].filter(Boolean).join(' · ');
  return failed > 0
    ? { text: `${count} · ${detail}`, fg: colors.danger, bg: colors.dangerBg, icon: 'alert-circle' }
    : { text: `${count} · ${detail}`, fg: colors.warn, bg: colors.warnBg, icon: 'time-outline' };
}
