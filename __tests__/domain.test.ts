import { formatLocalTime, isSameLocalDay } from '../src/domain/dates';
import { validateVisit } from '../src/domain/validation';

describe('validateVisit', () => {
  const ok = { shopName: 'Corner Store', outcome: 'sale' as const, note: '' };

  it('accepts a valid visit (note optional)', () => {
    expect(validateVisit(ok)).toEqual({});
  });
  it('requires a shop name of 2..80 trimmed characters', () => {
    expect(validateVisit({ ...ok, shopName: '' }).shopName).toBeDefined();
    expect(validateVisit({ ...ok, shopName: ' a ' }).shopName).toBeDefined();
    expect(validateVisit({ ...ok, shopName: 'ab' })).toEqual({});
    expect(validateVisit({ ...ok, shopName: 'x'.repeat(80) })).toEqual({});
    expect(validateVisit({ ...ok, shopName: 'x'.repeat(81) }).shopName).toBeDefined();
  });
  it('requires an outcome', () => {
    expect(validateVisit({ ...ok, outcome: null }).outcome).toBeDefined();
  });
  it('limits note to 500 characters', () => {
    expect(validateVisit({ ...ok, note: 'n'.repeat(500) })).toEqual({});
    expect(validateVisit({ ...ok, note: 'n'.repeat(501) }).note).toBeDefined();
  });
});

describe('isSameLocalDay', () => {
  // Local constructors keep these tests independent of the machine's timezone.
  const now = new Date(2026, 5, 15, 12, 0, 0);

  it('matches times on the same local day, including both edges', () => {
    expect(isSameLocalDay(new Date(2026, 5, 15, 0, 0, 0, 0).toISOString(), now)).toBe(true);
    expect(isSameLocalDay(new Date(2026, 5, 15, 23, 59, 59, 999).toISOString(), now)).toBe(true);
  });
  it('rejects one millisecond either side of local midnight', () => {
    expect(isSameLocalDay(new Date(2026, 5, 14, 23, 59, 59, 999).toISOString(), now)).toBe(false);
    expect(isSameLocalDay(new Date(2026, 5, 16, 0, 0, 0, 0).toISOString(), now)).toBe(false);
  });
  it('uses the given "now" near midnight', () => {
    const lateNight = new Date(2026, 5, 15, 23, 59, 0);
    expect(isSameLocalDay(new Date(2026, 5, 15, 0, 1, 0).toISOString(), lateNight)).toBe(true);
    expect(isSameLocalDay(new Date(2026, 5, 16, 0, 1, 0).toISOString(), lateNight)).toBe(false);
  });
  it('does not match the same day of another month or year', () => {
    expect(isSameLocalDay(new Date(2026, 4, 15, 12).toISOString(), now)).toBe(false);
    expect(isSameLocalDay(new Date(2025, 5, 15, 12).toISOString(), now)).toBe(false);
  });
});

describe('formatLocalTime', () => {
  it('formats local time', () => {
    expect(formatLocalTime(new Date(2026, 5, 15, 14, 5).toISOString())).toMatch(/^2:05\sPM$/);
  });
});
