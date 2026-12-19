/** True when the ISO timestamp falls on the same calendar day as `now` in the device's local timezone. */
export function isSameLocalDay(iso: string, now: Date = new Date()): boolean {
  const d = new Date(iso);
  return (
    d.getFullYear() === now.getFullYear() &&
    d.getMonth() === now.getMonth() &&
    d.getDate() === now.getDate()
  );
}

/** Local time like "2:05 PM". */
export function formatLocalTime(iso: string): string {
  return new Date(iso).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
}

/**
 * Local-day bounds for a date preset as ISO strings (`from` inclusive, `to` exclusive).
 * Built from local midnights, so "today" follows the device's timezone; ISO strings compare correctly as text.
 */
export function dateBounds(
  preset: 'today' | 'yesterday' | 'week' | 'all',
  now: Date = new Date(),
): { from: string | null; to: string | null } {
  const day = (offset: number) => new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset).toISOString();
  switch (preset) {
    case 'today':
      return { from: day(0), to: day(1) };
    case 'yesterday':
      return { from: day(-1), to: day(0) };
    case 'week':
      return { from: day(-6), to: day(1) }; // today and the six days before it
    default:
      return { from: null, to: null };
  }
}
